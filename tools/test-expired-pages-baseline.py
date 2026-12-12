"""Offline admission tests. No credentials, workflow dispatch or live HTTP."""
import copy
import runpy
import unittest
from contextlib import ExitStack
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import Mock, patch

fixtures = runpy.run_path(str(Path(__file__).with_name("test-verify-public-byte-parity.py")))
v = fixtures["v"]
Fixture, Response = fixtures["Fixture"], fixtures["Response"]
H, I, TRIAL, TREE, NEXT, M = (c * 40 for c in "abcdef")
NOW = datetime(2026, 12, 12, tzinfo=timezone.utc)
FUTURE = "2099-01-01T00:00:00+00:00"
IDENTITY = dict(run=31, attempt=1, job=32)
GRANT = dict(repository=v.REPO_ID, ref="refs/heads/main", base=v.BASE_584, consumer=585,
             purpose=v.BASELINE_TYPE, infra_pr=600, head=H, tested=TRIAL, tree=TREE,
             expires_at=FUTURE, request_sha256="1" * 64, issuer=9, workflow_id=10,
             workflow=".github/workflows/fixture.yml", job_name="fixture", step="certify",
             identity="fixture grant version", checker_evidence="fixture E digest")
SPEC = dict(phase="premerge", B=I, W=I, H=NEXT, M="", pr=585)
REF = v.BASELINE_TYPE + ":31"


class SourceBytes(unittest.TestCase):
    def setUp(self):
        self.api = Fixture()
        self.files = {f"page-{i}": bytes([i]) for i in range(78)}
        self.live = dict(self.files)
        self.pair = self.api.pair(TRIAL, self.files)
        for k in ("archive", "manifest"):
            self.pair[k]["expires_at"] = FUTURE
        original = self.api.pair(v.BASE_584, self.files)["manifest"]
        original.update(name="original", expires_at=FUTURE, run=48243396364)
        self.original = original
        member = v.unzip(self.api.download(f"/actions/artifacts/{original['id']}/zip"),
                         original, "public-site-manifest.json")
        active = dict(sha=v.BASE_584, pages=48243396364, attempt=1, build=148095772783,
                      deploy=148096171372, deployment=8401582450, status=24325366987, manifest=original)
        self.post = dict(H=H, B="1" * 40, pr=584, attempt=1, W=v.BASE_584, M=v.BASE_584,
                         prior=v.PRE_584, end=dict(active=active), files=78, http200=78, differences=0)
        pre = dict(B=self.post["B"], H=H, attempt=1, pr=584)
        stack = self.enterContext(ExitStack())
        self.record = stack.enter_context(patch.object(v, "pass_record", side_effect=lambda api, rid, *_:
            (self.post, v.POST_584["job"]) if rid == v.POST_584["run"] else (pre, v.PRE_584["job"])))
        self.api.logs = Mock(return_value="time Starting evidence " + v.compact(self.post["end"]))
        source = {"id": v.REPO_ID}
        self.api.get = Mock(return_value=dict(path=".github/workflows/pages.yml", head_branch="main",
                                repository=source, head_repository=source, head_sha=v.BASE_584,
                                event="workflow_run", status="completed", conclusion="success", run_attempt=1))
        stack.enter_context(patch.object(v, "artifact", return_value=original))
        stack.enter_context(patch.object(v, "MANIFEST_584", original))
        stack.enter_context(patch.object(v, "MEMBER_584", v.digest(member)))
        stack.enter_context(patch.object(v, "infrastructure_package", return_value=self.pair))
        self.status = 200
        self.http = stack.enter_context(patch.object(v, "http", side_effect=lambda url, _:
            Response(self.live[url.removeprefix(v.SITE)], self.status)))
        self.state = dict(main=v.BASE_584, package=self.pair, expiries=[FUTURE])
        self.observe = Mock(side_effect=lambda: copy.deepcopy(self.state))

    def compare(self, paths=None):
        return v.compare_recovery_bytes(self.api, GRANT, list(self.files) if paths is None else paths,
                                        self.observe, lambda: NOW)

    def test_two_fresh_comparisons(self):
        self.assertEqual(self.compare(), self.state)
        self.assertEqual(self.compare(), self.state)
        self.assertEqual(self.http.call_count, 156)
        self.assertEqual(self.observe.call_count, 4)

    def test_original_receipt_zip_and_member_binding(self):
        for change in (dict(pr=585), dict(W=I), dict(M=I), dict(prior=dict(v.PRE_584, attempt=2)),
                       dict(end=dict(active=dict(self.post["end"]["active"], manifest={})))):
            with self.subTest(change=change), patch.dict(self.post, change), self.assertRaises(v.Failure):
                self.compare()
        with patch.object(v, "MEMBER_584", "0" * 64), self.assertRaisesRegex(v.Failure, "member digest"):
            self.compare()
        self.api.zips[f"/actions/artifacts/{self.original['id']}/zip"] += b"x"
        with self.assertRaisesRegex(v.Failure, "ZIP integrity"):
            self.compare()

    def test_allowlist_live_and_final_freshness(self):
        with self.assertRaisesRegex(v.Failure, "allowlist"):
            self.compare(list(self.files)[1:])
        self.status = 302
        with self.assertRaisesRegex(v.Failure, "HTTP 302"):
            self.compare()
        self.status = 200
        self.live["page-17"] = b"changed"
        with self.assertRaisesRegex(v.Failure, "live bytes"):
            self.compare()
        self.live = self.files
        self.observe.side_effect = [self.state, dict(self.state, main=I)]
        with self.assertRaisesRegex(v.Failure, "changed"):
            self.compare()

    def test_minimum_at_end(self):
        self.state["expiries"] = [(NOW + timedelta(hours=1)).isoformat()]
        self.compare()
        self.state["expiries"] = [(NOW + timedelta(seconds=3599)).isoformat()]
        with self.assertRaisesRegex(v.Failure, "60 minutes"):
            self.compare()


class Installation(unittest.TestCase):
    def setUp(self):
        self.api = Mock()
        self.grant = dict(GRANT, blobs={p: "1" * 40 for p in v.INFRA_PATHS})
        repo = dict(id=v.REPO_ID)
        self.merge = dict(sha=I, parents=[dict(sha=v.BASE_584), dict(sha=H)], tree=dict(sha=TREE))
        self.tested = dict(self.merge, sha=TRIAL)
        self.data = {
            "/pulls/600": dict(number=600, merged=True, state="closed", base=dict(ref="main", sha=v.BASE_584,
                               repo=repo), head=dict(sha=H, repo=repo), merge_commit_sha=I, changed_files=3),
            "/git/commits/" + I: self.merge, "/git/commits/" + TRIAL: self.tested,
            "/pulls/600/files?per_page=100": [dict(filename=p, sha=b, status="modified") for p,b in self.grant["blobs"].items()],
            "/git/trees/" + TREE + "?recursive=1": dict(sha=TREE, truncated=False, tree=[
                dict(path=p, sha=b, type="blob", mode="100644") for p,b in self.grant["blobs"].items()])}
        self.api.get.side_effect = self.data.__getitem__

    def test_merge_and_install_scope(self):
        self.assertEqual(v.installed_revision(self.api, self.grant), I)
        for change in (dict(infra_pr=585), dict(head=v.DATA_HEAD_585), dict(tree=v.DATA_TREE_585),
                       dict(tested="cdb6df7877013d8e119348fcb7e78d88486c96c3"), dict(repository=1)):
            with self.subTest(change=change), self.assertRaises(v.Failure):
                v.installed_revision(self.api, dict(self.grant, **change))
        for parents in ([dict(sha=v.BASE_584)], [dict(sha=v.BASE_584),dict(sha=v.DATA_HEAD_585)],
                        [dict(sha=H),dict(sha=v.BASE_584)]):
            with patch.dict(self.merge, parents=parents), self.assertRaisesRegex(v.Failure, "parents/tree"):
                v.installed_revision(self.api, self.grant)
        with patch.dict(self.tested, tree=dict(sha=M)), self.assertRaisesRegex(v.Failure, "parents/tree"):
            v.installed_revision(self.api,self.grant)


    def test_native_candidate_uploads(self):
        pr = self.data["/pulls/600"]
        pr.update(merged=False, state="open", merge_commit_sha=TRIAL)
        branch = "infra/fixture"
        pr["head"]["ref"] = branch
        repo = dict(id=v.REPO_ID)
        success = dict(status="completed", conclusion="success")
        run = dict(id=77, run_attempt=2, head_branch=branch, head_sha=H, event="pull_request",
                   repository=repo, head_repository=repo, path=".github/workflows/ci.yml", **success)
        self.data["/actions/workflows/ci.yml/runs?event=pull_request&branch=infra%2Ffixture&head_sha="
                  + H + "&per_page=1"] = dict(workflow_runs=[run])
        job = dict(name="validate", id=78, run_id=77, run_attempt=2, head_sha=H,
                   check_run_url=v.API + "/check-runs/78", steps=[
                       dict(name="Test expired Pages baseline recovery boundaries", **success)], **success)
        self.data["/actions/runs/77/attempts/2/jobs?per_page=100"] = dict(total_count=1, jobs=[job])
        self.data["/branches/main"] = dict(protected=True, commit=dict(sha=v.BASE_584))
        self.data["/rules/branches/main"] = [dict(type="required_status_checks", parameters=dict(
            strict_required_status_checks_policy=True,
            required_status_checks=[dict(context="validate", integration_id=15368)]))]
        check = dict(app=dict(id=15368), head_sha=H, name="validate", **success)
        self.data["/check-runs/78"] = check
        logs = ["now Infrastructure candidate " + TRIAL + " " + TREE]
        for ident, kind in ((81, "archive"), (82, "manifest")):
            name = f"infra-public-{kind}-{H}-77-2"
            logs.append(f"now Artifact {name}.zip successfully finalized. Artifact ID {ident}")
            self.data["/actions/artifacts/" + str(ident)] = dict(
                id=ident, name=name, digest="sha256:" + "e"*64, size_in_bytes=45, expired=False,
                expires_at=FUTURE, workflow_run=dict(id=77, head_sha=H, head_branch=branch,
                    repository_id=v.REPO_ID, head_repository_id=v.REPO_ID))
        self.api.logs.return_value = "\n".join(logs)
        package = v.infrastructure_package(self.api, self.grant)
        self.assertEqual((package["sha"], package["archive"]["id"], package["manifest"]["id"]), (TRIAL, 81, 82))
        with patch.dict(check, app=dict(id=1)), self.assertRaisesRegex(v.Failure, "native validate"):
            v.infrastructure_package(self.api, self.grant)
        self.api.logs.return_value = self.api.logs.return_value.replace(TREE, M)
        with self.assertRaisesRegex(v.Failure, "packaged infrastructure trial"):
            v.infrastructure_package(self.api, self.grant)


class IssuanceHistory(unittest.TestCase):
    def setUp(self):
        self.api = Mock()
        self.rows = [dict(id=31, run_attempt=1)]
        self.repo = dict(id=v.REPO_ID)
        self.job = dict(id=32, name="fixture", head_sha=I, run_id=31, run_attempt=1, status="completed",
                        conclusion="success", steps=[dict(name="certify", status="completed", conclusion="success")])
        self.run = dict(id=31, run_attempt=1, status="completed", conclusion="success", head_sha=I,
                        repository=self.repo, head_repository=self.repo, event="workflow_dispatch", head_branch="main",
                        workflow_id=10, actor=dict(id=9), triggering_actor=dict(id=9), path=GRANT["workflow"])
        def get(path):
            if path.startswith("/actions/workflows/"):
                return dict(total_count=len(self.rows),workflow_runs=self.rows)
            if path.endswith("jobs?per_page=100"):
                return dict(total_count=1, jobs=[dict(self.job, run_attempt=int(path.split("/")[5]))])
            return dict(self.run, run_attempt=int(path.split("/")[-1]))
        self.api.get.side_effect = get
        self.lines = "now EXPIRED_PAGES_REQUEST " + GRANT["request_sha256"] + "\nnow " + v.BASELINE_LINE + "{}"
        self.api.logs.side_effect = lambda _: self.lines

    def read(self):
        return v.official_baseline_record(self.api,31,I,GRANT)

    def test_only_authenticated_single_success(self):
        self.assertEqual(self.read(), (IDENTITY, {}))
        for change in (dict(status="in_progress"),dict(actor=dict(id=5)),dict(triggering_actor=dict(id=5))):
            with patch.dict(self.run, change), self.assertRaises(v.Failure):
                self.read()
        with patch.dict(self.rows[0], run_attempt=2), self.assertRaisesRegex(v.Failure, "unique successful"):
            self.read()
        for change in (self.lines.replace("1" * 64, "2" * 64), self.lines.replace(v.BASELINE_LINE, v.RECEIPT)):
            self.api.logs.side_effect = lambda _, line=change: line
            with self.assertRaises(v.Failure):
                self.read()


class Admission(unittest.TestCase):
    def test_unconfigured_authority_and_phase(self):
        with self.assertRaisesRegex(v.Failure, "independent install authority"):
            v.prior_pin(Mock(), SPEC, REF)
        for change in (dict(phase="postdeploy"), dict(pr=586), dict(H=v.DATA_HEAD_585)):
            with self.assertRaises(v.Failure):
                v.prior_pin(Mock(), dict(SPEC, **change), REF)

    def setUp(self):
        self.api, self.authority = Mock(), Mock()
        self.pin = dict(sha=I, archive=dict(id=51, expires_at=FUTURE), manifest=dict(id=52, expires_at=FUTURE),
                        deployment=53, status=54, attempt=1)
        state = dict(active=self.pin, core=dict(run=15,attempt=1,validate=16))
        self.receipt = dict(type=v.BASELINE_TYPE, purpose=v.BASELINE_TYPE, consumer=585, grant=GRANT["identity"],
                            request_sha256=GRANT["request_sha256"], issuer=IDENTITY, infra_pr=600, B=v.BASE_584,
                            I=I,H_infra=H,tested=TRIAL,tree=TREE,E=GRANT["checker_evidence"],files=78,http200=78,
                            differences=0, start=state, end=state, expires_at=FUTURE,
                            original=dict(post=v.POST_584, pre=v.PRE_584, manifest=v.MANIFEST_584))
        self.authority.install_grant.return_value = GRANT
        self.authority.receipt_digest.return_value = v.document_digest(self.receipt)
        self.authority.consumer_observation.return_value = dict(head=NEXT, base=I, tested=TRIAL, tree=TREE)
        self.authority.accepted_observation.return_value = self.authority.consumer_observation.return_value
        self.api.get.side_effect = lambda p: dict(merge_commit_sha=TRIAL) if p=="/pulls/585" else dict(
            sha=TRIAL, parents=[dict(sha=I),dict(sha=NEXT)], tree=dict(sha=TREE))

    def configure(self):
        for name,value in (("external_baseline_authority",self.authority),("installed_revision",I),
                           ("official_baseline_record",(IDENTITY,self.receipt)),("verify_core",self.receipt["end"]["core"])):
            self.enterContext(patch.object(v,name,return_value=value))
        self.enterContext(patch.object(v,"refs",side_effect=lambda _,s:dict(main=s["W"])))
        return self.enterContext(patch.object(v,"deployment",return_value=self.pin))

    def test_idempotent_PRE_and_accepted_POST(self):
        self.configure()
        pin,link=v.prior_pin(self.api,SPEC,REF)
        self.assertEqual((pin,link),v.prior_pin(self.api,SPEC,REF))
        end=dict(refs=dict(main=I),active=pin,baseline=pin)
        pre=dict(SPEC,run=70,attempt=1,prior=link,end=end)
        v.recheck_recovered_pre(self.api,SPEC,pre)
        self.authority.accepted_pre.return_value=dict(run=70,attempt=1,job=71,receipt_sha256=v.document_digest(pre))
        post=dict(SPEC,phase="postdeploy",W=M,M=M)
        with patch.object(v,"pass_record",return_value=(pre,71)):
            self.assertEqual(v.prior_pin(self.api,post,"70")[0],pin)
            self.authority.accepted_pre.return_value=dict(run=72,attempt=1,job=73)
            with self.assertRaisesRegex(v.Failure, "accepted PRE"):
                v.prior_pin(self.api,post,"70")

    def test_replaced_pin_grant_receipt_or_main(self):
        deploy=self.configure()
        for key in ("archive","manifest","deployment","status","attempt"):
            deploy.return_value=dict(self.pin,**{key:99})
            with self.subTest(key=key), self.assertRaisesRegex(v.Failure,"active deployment"):
                v.prior_pin(self.api,SPEC,REF)
        deploy.return_value=self.pin
        for change in (dict(request_sha256="0"*64),dict(type="postdeploy"),dict(I=M),dict(E="different")):
            with patch.dict(self.receipt,change), self.assertRaisesRegex(v.Failure,"authority or lineage"):
                v.prior_pin(self.api,SPEC,REF)
        for change in (dict(B=M),dict(W=M)):
            with self.assertRaises(v.Failure):
                v.prior_pin(self.api,dict(SPEC,**change),REF)
        self.authority.install_grant.return_value = dict(GRANT,identity="different approval")
        with self.assertRaises(v.Failure):
            v.prior_pin(self.api,SPEC,REF)


if __name__ == "__main__":
    unittest.main(verbosity=2)
