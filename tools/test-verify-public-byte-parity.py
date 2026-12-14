"""Offline fixtures for the same decision functions used by workflow_dispatch."""
import copy
import importlib.util
import io
import json
import tarfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import Mock, patch

spec = importlib.util.spec_from_file_location("parity", Path(__file__).with_name("verify-public-byte-parity.py"))
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

B, H, M = (c * 40 for c in "abc")
FILES = {"index.html": b"hello", "assets/test.bin": b"\x00\xff"}


def archive(files, extra=()):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as tar:
        for path, data in files.items():
            member = tarfile.TarInfo("./" + path)
            member.size = len(data)
            tar.addfile(member, io.BytesIO(data))
        for path, kind in extra:
            member = tarfile.TarInfo(path)
            member.type = kind
            tar.addfile(member)
    return buf.getvalue()


def manifest(sha, files):
    return {"schemaVersion": 1, "sourceSha": sha, "files": [
        {"path": p, "bytes": len(raw), "sha256": v.digest(raw)} for p, raw in files.items()]}


def zipped(items):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for key, raw in items:
            z.writestr(key, raw)
    return buf.getvalue()


class Fixture:
    def __init__(self):
        self.zips = {}

    def pair(self, sha, files, declared_sha=None, declared_files=None):
        pair = dict(sha=sha)
        for key, name, raw in [
            ("archive", "artifact.tar", archive(files)),
            ("manifest", "public-site-manifest.json", json.dumps(
                manifest(declared_sha or sha, files if declared_files is None else declared_files)).encode())
        ]:
            ident = len(self.zips) + 1
            data = zipped([(name, raw)])
            self.zips[f"/actions/artifacts/{ident}/zip"] = data
            pair[key] = dict(id=ident, size=len(data), digest="sha256:" + v.digest(data))
        return pair

    def download(self, path):
        return self.zips[path]


class Response(io.BytesIO):
    def __init__(self, raw, status):
        super().__init__(raw)
        self.status = status
        self.headers = {}


class ByteTests(unittest.TestCase):
    def setUp(self):
        self.api = Fixture()
        self.state = {"baseline": self.api.pair(B, FILES), "active": self.api.pair(M, FILES)}
        self.live = dict(FILES)
        self.status = 200

    def compare(self, candidate=None):
        def http(url, headers):
            self.assertEqual(headers, {"Accept-Encoding": "identity", "Cache-Control": "no-cache"})
            self.assertTrue(url.startswith(v.SITE))
            return Response(self.live[url.removeprefix(v.SITE)], self.status)
        with patch.object(v, "http", http):
            return v.compare_packages(self.api, self.state, candidate)

    def test_postdeploy_and_premerge(self):
        self.assertEqual(self.compare(), 2)
        self.state["active"] = self.state["baseline"]
        self.assertEqual(self.compare(v.table(json.dumps(manifest(H, FILES)), H)), 2)

    def test_wrong_source_with_matching_bytes(self):
        with self.assertRaisesRegex(v.Failure, "source SHA"):
            v.table(json.dumps(manifest(B, FILES)), H)
        self.state["active"] = self.api.pair(M, FILES, declared_sha=H)
        with self.assertRaisesRegex(v.Failure, "source SHA"):
            self.compare()

    def test_joint_omission(self):
        short = {"index.html": FILES["index.html"]}
        with self.assertRaisesRegex(v.Failure, "baseline/candidate"):
            self.compare(v.table(json.dumps(manifest(H, short)), H))
        self.state["active"] = self.api.pair(M, short)
        with self.assertRaisesRegex(v.Failure, "baseline/archive"):
            self.compare()

    def test_changed_byte_or_extra_file(self):
        for files in (dict(FILES, **{"index.html": b"Hello"}), dict(FILES, extra=b"")):
            self.state["active"] = self.api.pair(M, files)
            with self.assertRaisesRegex(v.Failure, "baseline/archive"):
                self.compare()
        self.state["active"] = self.api.pair(M, FILES, declared_files={"index.html": b"Hello"})
        with self.assertRaisesRegex(v.Failure, "manifest/archive"):
            self.compare()

    def test_zip_integrity_and_unexpected_members(self):
        meta = self.state["active"]["archive"]
        meta["digest"] = "sha256:" + "0" * 64
        with self.assertRaisesRegex(v.Failure, "ZIP integrity"):
            self.compare()
        for entries in ([("wrong", b"")], [("artifact.tar", b""), ("other", b"")]):
            raw = zipped(entries)
            with self.assertRaisesRegex(v.Failure, "ZIP member"):
                v.unzip(raw, dict(size=len(raw), digest="sha256:" + v.digest(raw)), "artifact.tar")

    def test_paths_and_types(self):
        doc = manifest(H, FILES)
        doc["files"].append(doc["files"][0])
        with self.assertRaisesRegex(v.Failure, "duplicate"):
            v.table(json.dumps(doc), H)
        for path, kind in (("index.html", tarfile.REGTYPE), ("../a", tarfile.DIRTYPE),
                           ("/d", tarfile.REGTYPE), ("symlink", tarfile.SYMTYPE),
                           ("hardlink", tarfile.LNKTYPE), ("special", tarfile.FIFOTYPE)):
            with self.subTest(path=path), self.assertRaises(v.Failure):
                v.unpack(archive(FILES, [(path, kind)]))

    def test_live_change_redirect_error(self):
        self.live["index.html"] = b"Hello"
        with self.assertRaisesRegex(v.Failure, "live bytes"):
            self.compare()
        for self.status in (301, 302, 403, 404):
            with self.assertRaisesRegex(v.Failure, str(self.status)):
                self.compare()

    def test_artifact_403_and_credential_isolation(self):
        api = object.__new__(v.GitHub)
        api.headers = {"Authorization": "Bearer test"}
        for status in (302, 403):
            redirect = Response(b"", status)
            redirect.headers["Location"] = "https://download.invalid/fixture"
            with patch.object(v, "http", side_effect=[redirect, Response(b"zip", 200)]) as http:
                if status == 403:
                    with self.assertRaisesRegex(v.Failure, "HTTP 403"):
                        api.download("/actions/artifacts/10/zip")
                    self.assertEqual(http.call_count, 1)
                else:
                    self.assertEqual(api.download("/actions/artifacts/10/zip"), b"zip")
                    self.assertEqual(http.call_args_list[1].args, (redirect.headers["Location"], {}))


class EvidenceTests(unittest.TestCase):
    def test_snapshot_changes_and_same_sha_redeployment(self):
        end = {"refs": {"head": H, "main": B, "base": B}, "active": dict(
            deployment=1, status=2, pages=3, attempt=1, archive={"id": 4, "digest": "x"},
            manifest={"id": 5, "digest": "y"})}
        for section, key in (("refs", "head"), ("refs", "main"), ("refs", "base"),
                             *(("active", k) for k in end["active"])):
            changed = copy.deepcopy(end)
            changed[section][key] = 999
            with self.subTest(key=key), self.assertRaisesRegex(v.Failure, "changed"):
                v.same_state(end, changed)

    def test_expired_or_ambiguous(self):
        api = Mock()
        api.get.return_value = {"id": 1, "name": "github-pages", "expired": True, "workflow_run": {}}
        with self.assertRaisesRegex(v.Failure, "expiry"):
            v.artifact(api, 1, "github-pages", {})
        line = "time Artifact github-pages.zip successfully finalized. Artifact ID 42\n"
        for log in ("", line * 2):
            with self.assertRaisesRegex(v.Failure, "ambiguous"):
                v.uploaded(log, "github-pages")

    def test_workflow_receipt(self):
        run = dict(id=4, run_attempt=1, path=v.WORKFLOW, head_branch="main", head_sha=B,
                   event="workflow_dispatch", repository={"id": v.REPO_ID}, head_repository={"id": v.REPO_ID},
                   status="completed", conclusion="success")
        job = dict(id=7, name=v.JOB, run_id=4, run_attempt=1, head_sha=B, status="completed", conclusion="success",
                   steps=[dict(name=v.STEP, status="completed", conclusion="success")])
        receipt = dict(repo=v.REPO_ID, W=B, phase="postdeploy", ref="refs/heads/main", run=4, attempt=1,
                       differences=0, files=2, http200=2)
        def read():
            api = Mock()
            api.get.side_effect = [run, {"total_count": 1, "jobs": [job]}]
            api.logs.return_value = "time " + v.RECEIPT + v.compact(receipt)
            return v.pass_record(api, 4, "postdeploy", B)
        self.assertEqual(read(), (receipt, 7))
        for obj, key, value in ((run, "head_branch", "feature"), (run, "head_sha", H),
                                (run, "path", ".github/workflows/other.yml"),
                                (job, "conclusion", "skipped"), (job["steps"][0], "conclusion", "skipped"),
                                (receipt, "W", M), (receipt, "phase", "premerge"), (receipt, "http200", 1)):
            with patch.dict(obj, {key: value}), self.assertRaises(v.Failure):
                read()

    def test_initial_gate_and_wrong_premerge_proof(self):
        spec = dict(phase="premerge", B=B, H=H, pr=1)
        with self.assertRaisesRegex(v.Failure, "prior formal PASS"):
            v.prior_pin(None, spec, "")
        spec["phase"] = "postdeploy"
        with patch.object(v, "pass_record", return_value=({"B": B, "H": M, "pr": 1}, 7)):
            with self.assertRaisesRegex(v.Failure, "Base/Head/PR"):
                v.prior_pin(None, spec, "4")


class Transition584Tests(unittest.TestCase):
    def setUp(self):
        self.loc = dict(kind=v.TRANSITION_584, candidate=dict(run=10, attempt=1, job=20, artifact=30),
                        recheck=dict(run=11, attempt=1, job=21, artifact=31))
        n, anchor, rev = v.ANCHOR
        self.history = [dict(run_number=n+i, id=rid, head_sha=commit, run_attempt=1, workflow_id=436648932,
                             path=v.WORKFLOW, event="workflow_dispatch", status="completed", conclusion="success")
                        for i, (rid, commit) in enumerate(((anchor, rev), (49302386549, v.FAILED_SHA),
                                                           (10, v.PROOF_PINS["sha"]), (11, v.PROOF_PINS["sha"]),
                                                           (12, M)))]
        self.history[1]["conclusion"] = "failure"

    def test_only_original_396_failure(self):
        self.assertEqual((v.FAILED_SLOT, v.VERIFY_SLOT, v.RECHECK_SLOT, v.POST_SLOT), (396, 397, 398, 399))
        for key, value in (("id", 42), ("head_sha", H), ("run_attempt", 2),
                           ("conclusion", "success"), ("status", "in_progress")):
            with self.subTest(key=key), patch.dict(self.history[1], {key: value}):
                with self.assertRaisesRegex(v.Failure, "396 history"):
                    v.sequence584(self.history, self.loc, 12, M)

    def test_locator(self):
        self.assertEqual(v.locator584(v.compact(self.loc).encode()), self.loc)
        for field, value in (("artifact", 16681715321), ("job", 20), ("attempt", 2), ("run", 10)):
            with self.subTest(field=field), patch.dict(self.loc["recheck"], {field: value}):
                with self.assertRaisesRegex(v.Failure, "transition locator"):
                    v.locator584(v.compact(self.loc).encode())

    def test_technical_operator(self):
        with patch.multiple(v, APPROVED_PR=None, OPERATOR=None), self.assertRaisesRegex(v.Failure, "not configured"):
            v.configured584()
        with patch.multiple(v, APPROVED_PR=990001, OPERATOR=333):
            v.configured584()
            pr = dict(number=990001, base=dict(sha=v.BASE_584, ref="main", repo=dict(id=v.REPO_ID)),
                      head=dict(sha=H, repo=dict(id=v.REPO_ID)), user=dict(id=333))
            api = Mock()
            api.get.side_effect = v.Failure("reached official head check")
            with self.assertRaisesRegex(v.Failure, "reached official head check"):
                v.trial584(api, pr)
            api.get.assert_called_once_with("/git/commits/" + H)
            with self.assertRaisesRegex(v.Failure, "transition locator"):
                v.locator584(v.compact(dict(self.loc, kind="pages-584-independent-v1")).encode())

    def test_terminal_failed_pre_is_history_only(self):
        pin = dict(sha=M, deployment=5)
        state = dict(active=pin, core=dict(run=75))
        run = dict(id=13, run_number=400, workflow_id=436648932, run_attempt=1, event="workflow_dispatch",
                   head_sha=M, path=v.WORKFLOW, head_branch="main", repository=dict(id=v.REPO_ID),
                   head_repository=dict(id=v.REPO_ID), actor=dict(id=v.RECORDER), triggering_actor=dict(id=v.RECORDER))
        failure = dict(status="completed", conclusion="failure", started_at="2026-12-13T15:00:00Z",
                       completed_at="2026-12-13T15:01:00Z")
        run.update(failure)
        job = dict(failure, id=50, run_id=13, run_attempt=1, head_sha=M, name=v.JOB,
                   runner_group_name="GitHub Actions", steps=[dict(failure, name=v.STEP)])
        req = dict(phase="premerge", pr=99, B=M, H=H, M="", W=M, run=13, attempt=1)
        refs = dict(repo=v.REPO_ID, pr=99, base=M, head=H, main=M, merged=False)
        start = dict(refs=refs, active=pin, baseline=pin, core=state["core"])
        def classify(extra=""):
            api = Mock()
            api.get.side_effect = [run, run, dict(total_count=1, jobs=[job])]
            api.logs.return_value = ("t Comparison request " + v.compact(req) + "\n"
                                     "t Starting evidence " + v.compact(start) + "\n" + extra)
            return v.failed_pre584(api, run, state)
        self.assertIsNone(classify())
        for key, value in (("phase", "postdeploy"), ("run", 14), ("attempt", 2), ("B", B)):
            with patch.dict(req, {key: value}), self.assertRaisesRegex(v.Failure, "failed PRE request"):
                classify()
        for line in ("t " + v.RECEIPT + "{}", "t Comparison request {}", "t Transition retry eligible {}"):
            with self.assertRaisesRegex(v.Failure, "ambiguous failed PRE log"):
                classify(line)

    def test_sequence(self):
        v.sequence584(self.history, self.loc, 12, M)
        for i in range(5):
            with self.subTest(gap=i), self.assertRaisesRegex(v.Failure, "transition history gap"):
                v.sequence584(self.history[:i] + self.history[i+1:], self.loc, 12, M)

    def test_deleted_first_success(self):
        self.history[-1].update(id=13, run_number=v.POST_SLOT+1)
        with self.assertRaisesRegex(v.Failure, "transition history gap"):
            v.sequence584(self.history, self.loc, 13, M)

    def test_attempt_gap(self):
        self.history[2].update(run_attempt=3)
        with self.assertRaisesRegex(v.Failure, "transition origin attempt"):
            v.sequence584(self.history, self.loc, 12, M)


if __name__ == "__main__":
    unittest.main(verbosity=2)
