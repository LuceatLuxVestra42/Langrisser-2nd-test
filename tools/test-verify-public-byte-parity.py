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


if __name__ == "__main__":
    unittest.main(verbosity=2)
