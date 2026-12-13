"""Public comparison and separately gated one-time Pages proof issuance."""

import argparse
import base64
import tempfile
import hashlib
import io
import json
import os
import re
import stat
import subprocess
import sys
import tarfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

REPO = "LuceatLuxVestra42/Langrisser-2nd-test"
REPO_ID = 1382541829
WEB = "https://github.com/" + REPO
API = "https://api.github.com/repos/" + REPO
SITE = "https://luceatluxvestra42.github.io/Langrisser-2nd-test/"
WORKFLOW = ".github/workflows/public-byte-parity.yml"
JOB = "Compare public bytes"
STEP = "Verify published bytes"
RECEIPT = "PUBLIC_BYTE_PARITY_PASS "
BOOT_SHA = "406288191ab7f71e74bf432f61268b5862389e14"
BOOT = dict(sha=BOOT_SHA, deployment=8188455792, status=23577130307,
            pages=46593154283, attempt=1, build=142455692222, deploy=142456224862)
BOOT_ARTIFACTS = {
    "archive": (15459902472, "sha256:289f5c0eed1515a49b68605f0a91e445390f5731137a8a0382855da7ba001f26"),
    "manifest": (15460411504, "sha256:23f14cdc18a90e2dc4e737b4aaf1eeed0507572ddb28c89273700f48ff885bb8"),
}


class Failure(Exception):
    """Messages contain only controlled labels and verified numeric identifiers."""


def need(condition, label):
    if not condition:
        raise Failure(label)


def number(value):
    need(re.fullmatch(r"[1-9][0-9]{0,18}", str(value)), "numeric identifier")
    return int(value)


def sha(value):
    need(isinstance(value, str) and re.fullmatch("[0-9a-f]{40}", value), "source SHA format")
    return value


def digest(data):
    return hashlib.sha256(data).hexdigest()


def unique(items):
    result = {}
    for key, value in items:
        need(key not in result, "duplicate JSON key")
        result[key] = value
    return result


def parse(raw):
    return json.loads(raw, object_pairs_hook=unique)


def exact_one(rows, label):
    rows = list(rows)
    need(len(rows) == 1, label)
    return rows[0]


def compact(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"))


def path_name(path):
    need(isinstance(path, str) and all(p not in ("", ".", "..") for p in path.split("/"))
         and not re.search(r"[\\:%?#\x00-\x1f\x7f]", path), "unsafe public path")
    return path


def table(raw, expected_sha):
    manifest = parse(raw)
    need(type(manifest["schemaVersion"]) is int and manifest["schemaVersion"] == 1
         and manifest["sourceSha"] == expected_sha, "manifest version/source SHA")
    rows = manifest["files"]
    need(isinstance(rows, list) and rows, "empty or invalid manifest")
    result = {}
    for row in rows:
        path = path_name(row["path"])
        need(path not in result, "duplicate manifest path")
        need(type(row["bytes"]) is int and row["bytes"] >= 0
             and re.fullmatch("[0-9a-f]{64}", row["sha256"]), "manifest length/digest")
        result[path] = (row["bytes"], row["sha256"])
    return result


def unzip(raw, meta, member):
    need(len(raw) == meta["size"] and "sha256:" + digest(raw) == meta["digest"], "original ZIP integrity")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        info = exact_one(z.infolist(), "ZIP member count")
        kind = stat.S_IFMT(info.external_attr >> 16)
        need(info.orig_filename == member and kind in (0, stat.S_IFREG), "ZIP member identity/type")
        return z.read(info)


def unpack(raw):
    files, seen = {}, set()
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:") as tar:
        for member in tar:
            path = member.name.removeprefix("./")
            if member.isdir() and member.name in (".", "./"):
                path = "."
            else:
                path_name(path)
            need(path not in seen, "duplicate TAR path")
            seen.add(path)
            if member.isdir():
                continue
            need(member.type in (tarfile.REGTYPE, tarfile.AREGTYPE) and not member.issparse(), "TAR member type")
            with tar.extractfile(member) as stream:
                files[path] = stream.read()
            need(len(files[path]) == member.size, "TAR member length")
    return files


def fingerprint(files):
    return {p: (len(raw), digest(raw)) for p, raw in files.items()}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def http(url, headers):
    try:
        return build_opener(NoRedirect).open(Request(url, headers=headers), timeout=45)
    except HTTPError as exc:
        return exc


def read_ok(url, headers, stage, limit=None):
    with http(url, headers) as response:
        need(response.status == 200, f"{stage} HTTP {response.status}")
        return response.read() if limit is None else response.read(limit + 1)


class GitHub:
    def __init__(self):
        self.headers = {"Authorization": "Bearer " + os.environ["GH_TOKEN"],
                        "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}

    def get(self, path):
        return parse(read_ok(API + path, self.headers, "GitHub " + path.split("?")[0]))

    def download(self, path):
        # Only GitHub's exact repository API receives credentials. Its temporary
        # signed Location is used once, over TLS, without auth or redirect following.
        with http(API + path, self.headers) as response:
            if response.status == 200:
                return response.read()
            need(response.status == 302, f"GitHub {path} HTTP {response.status}")
            location = response.headers["Location"]
            target = urlsplit(location)
            need(target.scheme == "https" and target.hostname and not target.username and not target.password,
                 "download redirect origin")
        return read_ok(location, {}, "GitHub download " + path)

    def logs(self, job):
        return self.download(f"/actions/jobs/{number(job)}/logs").decode("utf-8-sig")


def run_identity(run, filename, revision, events):
    need(run["repository"]["id"] == run["head_repository"]["id"] == REPO_ID
         and run["path"] == filename and run["head_branch"] == "main"
         and run["event"] in events and run["head_sha"] == revision, "workflow provenance")


def finished(obj, label):
    need(obj["status"] == "completed" and obj["conclusion"] == "success", label)


def jobs(api, run):
    path = f"/actions/runs/{number(run['id'])}/attempts/{number(run['run_attempt'])}/jobs?per_page=100"
    data = api.get(path)
    need(data["total_count"] == len(data["jobs"]), "incomplete job list")
    return data["jobs"]


def successful_job(rows, run, name):
    job = exact_one((j for j in rows if j["name"] == name), "missing or ambiguous job")
    finished(job, "job conclusion")
    need(job["run_id"] == run["id"] and job["run_attempt"] == run["run_attempt"]
         and job["head_sha"] == run["head_sha"], "job provenance")
    return job


def verify_core(api, revision):
    runs = api.get(f"/actions/workflows/ci.yml/runs?head_sha={revision}&event=push&branch=main&per_page=1")
    need(runs["workflow_runs"], "missing push CI")
    run = runs["workflow_runs"][0]
    run_identity(run, ".github/workflows/ci.yml", revision, {"push"})
    finished(run, "push CI result")
    validate = successful_job(jobs(api, run), run, "validate")
    return dict(run=run["id"], attempt=run["run_attempt"], validate=validate["id"])


def artifact(api, ident, name, run):
    data = api.get(f"/actions/artifacts/{number(ident)}")
    source = data["workflow_run"]
    need(data["id"] == ident and data["name"] == name and data["expired"] is False
         and datetime.fromisoformat(data["expires_at"].replace("Z", "+00:00")) > datetime.now(timezone.utc)
         and source["id"] == run["id"] and source["head_sha"] == run["head_sha"]
         and source["head_branch"] == "main" and source["repository_id"] == source["head_repository_id"] == REPO_ID,
         f"artifact {ident} provenance or expiry")
    need(re.fullmatch("sha256:[0-9a-f]{64}", data["digest"]) and data["size_in_bytes"] > 0,
         f"artifact {ident} digest/size")
    return dict(id=ident, name=name, size=data["size_in_bytes"], digest=data["digest"],
                expired=False, expires_at=data["expires_at"], run=run["id"])


def uploaded(log, name):
    pattern = rf"(?m)^\S+ Artifact {re.escape(name)}\.zip successfully finalized\. Artifact ID (\d+)\s*$"
    return number(exact_one(re.findall(pattern, log), "ambiguous build artifact"))


def deployment(api, revision, pin=None):
    if pin is None:
        dep = exact_one(api.get("/deployments?environment=github-pages&per_page=1"), "active deployment")
    else:
        dep = api.get(f"/deployments/{number(pin['deployment'])}")
    dep_id = number(dep["id"])
    need(dep["sha"] == revision and dep["environment"] == "github-pages" and dep["ref"] == "main"
         and dep["performed_via_github_app"]["id"] == 15368, "deployment provenance")
    if pin is None:
        status = exact_one(api.get(f"/deployments/{dep_id}/statuses?per_page=1"), "active deployment status")
    else:
        status = api.get(f"/deployments/{dep_id}/statuses/{number(pin['status'])}")
    need(status["state"] == "success" and status["environment_url"] == SITE, "deployment status/site")
    match = re.fullmatch(re.escape(WEB) + r"/actions/runs/(\d+)/job/(\d+)", status["log_url"])
    need(match, "deployment to Pages job link")
    run_id, deploy_id = map(number, match.groups())
    run = api.get(f"/actions/runs/{run_id}")
    run_identity(run, ".github/workflows/pages.yml", revision, {"workflow_run", "workflow_dispatch"})
    finished(run, "Pages conclusion")
    rows = jobs(api, run)
    build = successful_job(rows, run, "build")["id"]
    deploy = successful_job(rows, run, "deploy")["id"]
    need(deploy == deploy_id, "deployment to Pages attempt")
    log = api.logs(build)
    name = "pages-source-manifest-" + revision
    archive_id = uploaded(log, "github-pages")
    consumed = re.findall(r'(?m)^\S+\s+"artifact_id":\s*(\d+),?\s*$', api.logs(deploy))
    need(consumed == [str(archive_id)], "deploy/archive linkage")
    result = dict(sha=revision, deployment=dep_id, status=status["id"], pages=run_id,
                  attempt=run["run_attempt"], build=build, deploy=deploy,
                  archive=artifact(api, archive_id, "github-pages", run),
                  manifest=artifact(api, uploaded(log, name), name, run))
    if pin == BOOT:
        need(all(result[k] == v for k, v in BOOT.items()), "initial deployment pin")
        for key, pair in BOOT_ARTIFACTS.items():
            need((result[key]["id"], result[key]["digest"]) == pair, "initial artifact pin")
    elif pin is not None:
        need(result == pin, "previous certified deployment changed")
    return result


def package(api, evidence):
    def member(key, filename):
        meta = evidence[key]
        raw = api.download(f"/actions/artifacts/{meta['id']}/zip")
        return unzip(raw, meta, filename)
    rows = table(member("manifest", "public-site-manifest.json"), evidence["sha"])
    files = unpack(member("archive", "artifact.tar"))
    need(fingerprint(files) == rows, "manifest/archive file set or bytes")
    return files


def live_file(item):
    path, expected = item
    raw = read_ok(SITE + quote(path_name(path), safe="/"),
                  {"Accept-Encoding": "identity", "Cache-Control": "no-cache"}, "live " + path, len(expected))
    need(len(raw) == len(expected) and digest(raw) == digest(expected) and raw == expected, "live bytes " + path)


def compare_packages(api, state, candidate):
    baseline = package(api, state["baseline"])
    active = state["active"]
    current = baseline if active == state["baseline"] else package(api, active)
    return compare_files(baseline, current, candidate)


def compare_files(baseline, current, candidate):
    need(current == baseline, "certified baseline/archive paths or bytes")
    if candidate is not None:
        need(candidate == fingerprint(baseline), "certified baseline/candidate paths or bytes")
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(live_file, current.items()))
    return len(current)


def pass_record(api, run_id, phase, revision):
    run = api.get(f"/actions/runs/{number(run_id)}")
    run_identity(run, WORKFLOW, revision, {"workflow_dispatch"})
    finished(run, "comparison run conclusion")
    job = successful_job(jobs(api, run), run, JOB)
    step = exact_one((s for s in job["steps"] if s["name"] == STEP), "comparison step missing")
    finished(step, "comparison step conclusion")
    lines = re.findall(r"(?m)^\S+ " + RECEIPT + r"(\{[^\r\n]*\})\r?$", api.logs(job["id"]))
    result = parse(exact_one(lines, "unique comparison receipt"))
    need(result["repo"] == REPO_ID and result["W"] == revision and result["phase"] == phase
         and result["ref"] == "refs/heads/main" and result["run"] == run["id"]
         and result["attempt"] == run["run_attempt"] and result["differences"] == 0
         and result["files"] > 0 and result["http200"] == result["files"], "comparison receipt identity")
    return result, job["id"]


def inputs(data):
    phase = data["phase"]
    need(phase in ("premerge", "postdeploy"), "comparison phase")
    return dict(phase=phase, pr=number(data["pr"]), B=sha(data["base"]), H=sha(data["head"]),
                M=sha(data["merged"]) if phase == "postdeploy" else "",
                W=sha(data["base"] if phase == "premerge" else data["merged"]))


def prior_pin(api, spec, proof):
    if not proof:
        need(spec["phase"] == "postdeploy" and spec["B"] == BOOT_SHA, "missing prior formal PASS")
        return BOOT, None
    pre = spec["phase"] == "premerge"
    prior, job = pass_record(api, proof, "postdeploy" if pre else "premerge", spec["B"])
    if pre:
        need(prior["M"] == spec["B"], "previous postdeploy Main")
    else:
        need(all(prior[k] == spec[k] for k in ("B", "H", "pr")), "previous premerge Base/Head/PR")
    return prior["end"]["active"], dict(run=prior["run"], attempt=prior["attempt"], job=job)


def refs(api, spec):
    repo = api.get("")
    need(repo["full_name"] == REPO and repo["id"] == REPO_ID and repo["default_branch"] == "main",
         "repository/default branch")
    branch = api.get("/branches/main")
    main = branch["commit"]["sha"]
    need(branch["protected"] and main == spec["W"], "Main protection or revision")
    pr = api.get(f"/pulls/{spec['pr']}")
    need(pr["number"] == spec["pr"] and pr["base"]["ref"] == "main"
         and pr["base"]["repo"]["id"] == pr["head"]["repo"]["id"] == REPO_ID
         and pr["base"]["sha"] == spec["B"] and pr["head"]["sha"] == spec["H"], "PR Base/Head")
    if spec["phase"] == "premerge":
        need(pr["state"] == "open" and not pr["merged"], "PR no longer open")
    else:
        need(pr["merged"] and pr["state"] == "closed" and pr["merge_commit_sha"] == main, "merged PR identity")
        parents = api.get("/commits/" + main)["parents"]
        need(parents and parents[0]["sha"] == spec["B"], "merged Main first parent")
    return dict(repo=repo["id"], pr=pr["number"], base=pr["base"]["sha"], head=pr["head"]["sha"],
                main=main, merged=pr["merged"])


def snapshot(api, spec, pin):
    current_refs = refs(api, spec)
    baseline = deployment(api, spec["B"], pin)
    active = deployment(api, spec["W"])
    return dict(refs=current_refs, baseline=baseline, active=active, core=verify_core(api, spec["W"]))


def same_state(start, end):
    need(start == end, "PR/Main, deployment, CI, Pages attempt or artifacts changed")


# The original #416 PRE remains evidence for its original PR. These pins expire
# with the #415 archive. H, its blobs and its test merge come from the checkpoint.
BASE_415 = "f2749831ac64cc619f6ee825a2f153b6def583b2"
HEAD_416 = "85e99d0c9e777fdeb94fff51d30929bc79070213"
MERGE_416 = "28c1e8c753fc83cfe5771d0819231587dc96258d"
POST_415 = dict(run=46922725018, attempt=1, job=143608600050)
PRE_416 = dict(run=46930750554, attempt=1, job=143638379117)
PIN_415_DIGEST = "47fedb308348de9aa497a3836f129aa172caa7bb7e66f4dee7814d8a64685745"
TABLE_415_DIGEST = "3462dba42ff041f704f8f0df6c63578033d4386799c84f537e3c999001e34a82"
ARCHIVE_EXPIRY = "2026-12-03T16:06:26Z"
MERGE_CUTOFF = "2026-12-03T15:06:26Z"
RECORDER = 306511590
RECORDER_APP = 1144995  # chatgpt-codex-connector
RECOVERY_WORKFLOW = 436648932
RECOVERY_MARK = "416-continuity-v2.1"
RECOVERY_DIFF = {
    "canonical/hero-final-job-base-mobility.v1.json": "added",
    "evidence/source/jobs/hero-final-job-base-mobility-3-4-5-6-7.v1.json": "added",
    "tools/test-hero-final-job-base-mobility.mjs": "added",
    "tools/test-hero-semantic-canonicals.mjs": "modified",
    "tools/verify-public-byte-parity.py": "modified",
}


def document_digest(obj):
    return digest(compact(obj).encode("utf-8"))


def hex_digest(value):
    need(isinstance(value, str) and re.fullmatch("[0-9a-f]{64}", value), "recovery SHA-256")
    return value


def recovery_input(raw):
    need(0 < len(raw) <= 1024, "recovery input size")
    data = parse(raw.decode("utf-8"))
    need(isinstance(data, dict) and set(data) == {"recovery", "comment", "body_sha256", "state_sha256"}
         and data["recovery"] == RECOVERY_MARK and type(data["comment"]) is int, "recovery input schema")
    number(data["comment"])
    hex_digest(data["body_sha256"])
    hex_digest(data["state_sha256"])
    return data


def recovery_prior(api):
    parents = api.get("/git/commits/" + MERGE_416)["parents"]
    need([p["sha"] for p in parents] == [BASE_415, HEAD_416], "original #416 parents")
    pre, pre_job = pass_record(api, PRE_416["run"], "premerge", BASE_415)
    post, post_job = pass_record(api, POST_415["run"], "postdeploy", BASE_415)
    pin = post["end"]["active"]
    need((pre["pr"], pre["B"], pre["H"], pre["M"], pre["attempt"], pre_job) ==
         (416, BASE_415, HEAD_416, "", 1, PRE_416["job"])
         and (post["pr"], post["M"], post["attempt"], post_job) == (415, BASE_415, 1, POST_415["job"])
         and pre["prior"] == POST_415 and pre["end"]["active"] == pin
         and pre["files"] == post["files"] == 78 and document_digest(pin) == PIN_415_DIGEST,
         "recovery prior receipts or #415 deployment")
    return pin


def recovery_diff(api, head, tree):
    comparison = api.get(f"/compare/{MERGE_416}...{head}")
    files = comparison["files"]
    need(comparison["status"] == "ahead" and comparison["merge_base_commit"]["sha"] == MERGE_416
         and len(files) == len(RECOVERY_DIFF)
         and {f["filename"]: f["status"] for f in files} == RECOVERY_DIFF, "recovery diff")
    data = api.get(f"/git/trees/{tree}?recursive=1")
    need(data["sha"] == tree and data["truncated"] is False, "recovery tree")
    blobs = {e["path"]: e["sha"] for e in data["tree"] if e["type"] == "blob" and e["mode"] == "100644"}
    manifest = []
    for f in sorted(files, key=lambda row: row["filename"]):
        path = f["filename"]
        need(blobs.get(path) == sha(f["sha"]), "recovery file blob/mode")
        manifest.append(dict(path=path, operation=f["status"], mode="100644", blob=f["sha"]))
    return manifest


def recovery_pr_ci(api, pr, run_id, created):
    head = pr["head"]["sha"]
    run = api.get(f"/actions/runs/{number(run_id)}")
    # GitHub can drop pull_requests after a merged branch is deleted. The
    # immutable job log must still prove refs/remotes/pull/417/merge below.
    if run["pull_requests"]:
        link = exact_one(run["pull_requests"], "recovery PR run association")
        need(link["number"] == 417 and link["base"]["sha"] == MERGE_416 and link["head"]["sha"] == head
             and link["head"]["repo"]["id"] == link["base"]["repo"]["id"] == REPO_ID, "recovery PR run link")
    need(run["id"] == run_id and run["repository"]["id"] == run["head_repository"]["id"] == REPO_ID
         and run["path"] == ".github/workflows/ci.yml" and run["event"] == "pull_request"
         and run["head_sha"] == head and run["head_branch"] == pr["head"]["ref"] and pr["number"] == 417
         and pr["head"]["repo"]["id"] == pr["base"]["repo"]["id"] == REPO_ID
         and pr["base"]["ref"] == "main" and pr["base"]["sha"] == MERGE_416, "recovery native PR CI")
    finished(run, "recovery PR CI conclusion")
    job = successful_job(jobs(api, run), run, "validate")
    need(datetime.fromisoformat(job["completed_at"]) <= created, "checkpoint precedes PR validate")
    check_id = number(job["check_run_url"].removeprefix(API + "/check-runs/"))
    # The existing workflow has no Checks permission. Use only the public endpoint.
    check = parse(read_ok(f"{API}/check-runs/{check_id}", {}, "public PR validate check"))
    finished(check, "required validate conclusion")
    need(check["id"] == check_id and check["name"] == "validate" and check["app"]["id"] == 15368
         and check["head_sha"] == head and check["details_url"] == f"{WEB}/actions/runs/{run_id}/job/{job['id']}",
         "required validate integration/job")
    # Only the checkout action's own output, before any project step executes.
    log = api.logs(job["id"])
    checkout, separator, _ = log.partition("##[group]Run actions/setup-node@")
    need(separator and "##[group]Run actions/checkout@" in checkout, "PR checkout step boundary")
    pattern = r"(?m)^\S+ \[command\]/usr/bin/git log -1 --format=%H\r?\n\S+ ([0-9a-f]{40})\r?$"
    tested = exact_one(re.findall(pattern, checkout), "PR checkout revision")
    need(f"+{tested}:refs/remotes/pull/417/merge" in checkout, "PR checkout merge ref")
    return dict(run=run_id, attempt=run["run_attempt"], job=job["id"], check=check_id,
                integration=15368, checkout=tested)


def recovery_checkpoint(api, spec, envelope, pin, now):
    pr = api.get("/pulls/417")
    comment = api.get(f"/issues/comments/{envelope['comment']}")
    app = comment.get("performed_via_github_app")
    need(comment["id"] == envelope["comment"] and comment["issue_url"] == API + "/issues/417"
         and comment["user"]["type"] == "User" and comment["user"]["id"] == RECORDER
         and isinstance(app, dict) and app.get("id") == RECORDER_APP, "recovery checkpoint provenance")
    raw = comment["body"].encode("utf-8")
    need(len(raw) <= 16384 and digest(raw) == envelope["body_sha256"], "recovery checkpoint body")
    doc = parse(raw)
    merged = datetime.fromisoformat(pr["merged_at"])
    need(datetime.fromisoformat(comment["created_at"]) <= datetime.fromisoformat(comment["updated_at"]) < merged
         and merged <= datetime.fromisoformat(MERGE_CUTOFF) and now < datetime.fromisoformat(ARCHIVE_EXPIRY),
         "recovery checkpoint timing")
    old_ci = api.get(f"/actions/workflows/ci.yml/runs?head_sha={MERGE_416}&event=push&branch=main&per_page=100")
    need(old_ci["total_count"] == len(old_ci["workflow_runs"]) and
         all(datetime.fromisoformat(r["created_at"]) > merged for r in old_ci["workflow_runs"]),
         "original #416 native CI existed before recovery merge")
    head = spec["H"]
    ci = recovery_pr_ci(api, pr, doc["pr_ci"]["run"], datetime.fromisoformat(comment["created_at"]))
    tested, actual = (api.get("/git/commits/" + revision) for revision in (ci["checkout"], spec["M"]))
    tree = sha(tested["tree"]["sha"])
    for revision, commit in ((ci["checkout"], tested), (spec["M"], actual)):
        need(commit["sha"] == revision and [p["sha"] for p in commit["parents"]] == [MERGE_416, head]
             and commit["tree"]["sha"] == tree, "recovery merge parents/tree")
    rules = api.get("/rules/branches/main")
    strict = exact_one((r["parameters"] for r in rules if r["type"] == "required_status_checks"), "recovery main checks")
    need(strict["strict_required_status_checks_policy"] is True and
         dict(context="validate", integration_id=15368) in strict["required_status_checks"], "strict native validate")
    # At adoption the repository requires zero reviews. Fail closed if that changes.
    need(not any(r["type"] == "pull_request" and r["parameters"]["required_approving_review_count"]
                 for r in rules), "changed required review policy")
    expected = dict(recovery=RECOVERY_MARK, repo=REPO_ID, pr=417, base=MERGE_416, head=head,
                    files=recovery_diff(api, head, tree), tree=tree, pr_ci=ci, required_reviews=[],
                    review_sha256=hex_digest(doc["review_sha256"]), recorder=RECORDER, dispatcher=RECORDER,
                    author_type="User", recorder_app=RECORDER_APP, expires_at=ARCHIVE_EXPIRY, post415=POST_415, pre416=PRE_416, baseline=pin,
                    candidate_sha256=hex_digest(doc["candidate_sha256"]), table_sha256=TABLE_415_DIGEST,
                    public=dict(files=78, http200=78, differences=0))
    need(compact(doc) == compact(expected), "recovery checkpoint schema or evidence")
    return doc


def recovery_state(api, spec, pin):
    return dict(refs=refs(api, spec), baseline=deployment(api, BASE_415, pin),
                active=deployment(api, spec["M"]), core=verify_core(api, spec["M"]))


def recovery_run(api, spec, data, run, raw):
    need(spec["phase"] == "postdeploy" and spec["pr"] == 417 and spec["B"] == MERGE_416
         and data.get("proof_run") == str(PRE_416["run"]) and run["workflow_id"] == RECOVERY_WORKFLOW
         and run["run_attempt"] == 1 and run["actor"]["id"] == run["triggering_actor"]["id"] == RECORDER,
         "recovery dispatch identity")
    envelope = recovery_input(raw)
    print("Recovery input SHA-256 " + digest(raw), flush=True)
    pin = recovery_prior(api)

    def observe():
        doc = recovery_checkpoint(api, spec, envelope, pin, datetime.now(timezone.utc))
        state = recovery_state(api, spec, pin)
        need(document_digest({k: state[k] for k in ("core", "active")}) == envelope["state_sha256"],
             "recovery merged CI/deployment pin")
        return doc, state

    doc, start = observe()
    print("Starting evidence " + compact(start), flush=True)
    baseline = package(api, start["baseline"])
    current = package(api, start["active"])
    rows = fingerprint(baseline)
    need(len(rows) == 78 and document_digest(rows) == doc["table_sha256"]
         and digest(candidate_bytes(spec["H"], rows)) == doc["candidate_sha256"], "recovery 78-file candidate")
    count = compare_files(baseline, current, rows)
    end_doc, end = observe()
    same_state(start, end)
    expiries = [end[side][kind]["expires_at"] for side in ("baseline", "active") for kind in ("archive", "manifest")]
    need(end_doc == doc and count == 78 and datetime.now(timezone.utc) <
         min(datetime.fromisoformat(value) for value in [doc["expires_at"], *expiries]), "recovery final checkpoint")
    recovery = dict(input_sha256=digest(raw), comment=envelope["comment"], body_sha256=envelope["body_sha256"],
                    state_sha256=envelope["state_sha256"], original_pre=dict(pr=416, B=BASE_415, H=HEAD_416),
                    missing_416=["push CI", "postdeploy"])
    return end, PRE_416, count, recovery


def accepted_recovery(record, raw):
    envelope = recovery_input(raw)
    need(record["phase"] == "postdeploy" and record["pr"] == 417 and record["B"] == MERGE_416
         and record["W"] == record["M"] == record["end"]["active"]["sha"] and record["attempt"] == 1
         and record["prior"] == PRE_416 and record["files"] == record["http200"] == 78 and record["differences"] == 0
         and document_digest(record["end"]["baseline"]) == PIN_415_DIGEST, "recovery handoff lineage")
    binding = record["recovery"]
    need(binding["input_sha256"] == digest(raw) and all(binding[k] == envelope[k] for k in
         ("comment", "body_sha256", "state_sha256")) and document_digest({k: record["end"][k] for k in
         ("core", "active")}) == envelope["state_sha256"], "recovery handoff exact input")


def accept_recovery(args):
    # Consume the ordinary accept output before emitting an authenticated handoff.
    from contextlib import redirect_stdout
    output = io.StringIO()
    with redirect_stdout(output):
        accept(args)
    record = parse(output.getvalue().splitlines()[-1])
    accepted_recovery(record, args.candidate.read_bytes())
    print(output.getvalue(), end="")


def dispatch_request(api, run, spec):
    """Classify only trusted job output for this exact run/attempt and Main."""
    job = exact_one((j for j in jobs(api, run) if j["name"] == JOB), "unresolved dispatch job")
    need(job["run_id"] == run["id"] and job["run_attempt"] == run["run_attempt"]
         and job["head_sha"] == spec["M"], "unresolved dispatch job attribution")
    log = api.logs(job["id"])
    line = exact_one(re.findall(r"(?m)^\S+ Comparison request (\{.*\})\r?$", log), "unresolved dispatch request")
    request = parse(line)
    expected = dict(**spec, run=run["id"], attempt=run["run_attempt"])
    need(request.keys() == expected.keys() and all(request[k] == expected[k] for k in ("W", "run", "attempt")),
         "unresolved dispatch request attribution")
    if compact(request) != compact(expected):
        return None  # A different PR/phase/Base/Head was actually requested.
    return hex_digest(exact_one(re.findall(r"(?m)^\S+ Recovery input SHA-256 ([0-9a-f]{64})\r?$", log),
                                "unresolved recovery input digest"))


def recovery_result(args):
    """Read-only reconciliation of the designated operator's serial dispatch ledger."""
    api = CloudGitHub(args.job_logs)
    spec = inputs(vars(args))
    raw = args.candidate.read_bytes()
    envelope = recovery_input(raw)
    first = number(args.run)
    current = number(args.second_run) if args.second_run else first
    need(not args.second_run or current > first, "second dispatch identity")

    def dispatch(ident):
        run = api.get(f"/actions/runs/{ident}")
        run_identity(run, WORKFLOW, spec["M"], {"workflow_dispatch"})
        need(run["id"] == ident and run["workflow_id"] == RECOVERY_WORKFLOW and run["run_attempt"] == 1
             and run["actor"]["id"] == run["triggering_actor"]["id"] == RECORDER, "handoff dispatch identity")
        return run

    run = dispatch(first)
    need(run["status"] == "completed", "dispatch still pending")
    if run["conclusion"] == "success":
        need(current == first, "successful first dispatch already consumed")
        accept_recovery(args)
        return
    need(run["conclusion"] in ("failure", "cancelled", "timed_out"), "unresolved first dispatch")
    # Only a completed successful run can authenticate a receipt. A failed
    # run can legitimately have printed one before its summary or cleanup failed.
    need(dispatch_request(api, run, spec) == digest(raw), "unresolved first dispatch")
    if current != first:
        finished(dispatch(current), "second dispatch consumed or pending")
        output = io.StringIO()
        from contextlib import redirect_stdout
        with redirect_stdout(output):
            accept_recovery(argparse.Namespace(**{**vars(args), "run": current}))
        print("Authenticated recovery dispatches " + compact(dict(first=first, second=current, input_sha256=digest(raw))))
        print(output.getvalue(), end="")
        return
    # Discover an unrecorded second request before authorizing one. Unreadable
    # or ambiguous requests by this actor fail closed. Other actors cannot
    # execute this branch. A known successful second ID was handled above.
    path = (f"/actions/workflows/{RECOVERY_WORKFLOW}/runs?head_sha={spec['M']}"
            "&event=workflow_dispatch&branch=main&per_page=100")
    listed = api.get(path)
    candidates = list(listed["workflow_runs"])
    for page in range(2, (listed["total_count"] + 99) // 100 + 1):
        candidates.extend(api.get(f"{path}&page={page}")["workflow_runs"])
    ids = {r["id"] for r in candidates}
    need(first in ids and len(ids) == len(candidates) == listed["total_count"], "incomplete same-M dispatch listing")
    for other in candidates:
        if other["id"] <= first:
            continue
        run_identity(other, WORKFLOW, spec["M"], {"workflow_dispatch"})
        need(other["workflow_id"] == RECOVERY_WORKFLOW, "unresolved dispatch workflow")
        if number(other["actor"]["id"]) != RECORDER:
            continue
        need(dispatch_request(api, other, spec) != digest(raw), "reconcile matching recovery dispatch before retry")
    pin = recovery_prior(api)
    recovery_checkpoint(api, spec, envelope, pin, datetime.now(timezone.utc))
    state = recovery_state(api, spec, pin)
    need(document_digest({k: state[k] for k in ("core", "active")}) == envelope["state_sha256"],
         "changed merged evidence before retry")
    print("First dispatch resolved without PASS. One identical new dispatch is eligible.")


# One-shot transition. Never accepted by pass_record(), prior_pin() or #417.
FIRST_BASE = 'f74acb12ae78b00c374ac0d6d102e6c2b782c300'
FIRST_MEMBER = '781a93b8b6ca4f073a97a12274252f61fd6835676a83a627d1a2f92fcfc1c8da'
FIRST_ZIP = 'b7ddb187bcf2f89597ab50090740ef1e8b914f947d7f49256cb5b9a43f642d41'
FIRST_FILES = {WORKFLOW, '.github/workflows/pages.yml', 'tools/verify-public-byte-parity.py'}
FIRST_JOB = 'First Pages proof'
FIRST_MARK = 'PAGES_BOOTSTRAP_POST '
SUBJECT = 'public-deployment-manifest.json'
BUNDLE = 'attestation.jsonl'
OWNER = 'LuceatLuxVestra42'
OWNER_ID = 306511590
OWNER_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDy182M9VBbvVsBVuhnDldw+zc+M1me4BPD6z2jBiFQ1'
OWNER_FP = 'SHA256:lZ9ZUc52JQqutKv1St2fFQuurw6TCS4oYIc6eodiY1Q'
GH_PIN = '65e098a13a11574c11336202c5fb2bf7dea32988af63786a9f70ce9e12ac7514'
MAIN_REF = 'refs/heads/main'


def encode_bytes(raw):
    return base64.b64encode(raw).decode('ascii')


def decode_bytes(value, limit):
    need(isinstance(value, str) and 0 < len(value) <= 4*((limit+2)//3), 'encoded size')
    try:
        raw = base64.b64decode(value, validate=True)
    except ValueError:
        raise Failure('invalid base64') from None
    need(0 < len(raw) <= limit and encode_bytes(raw) == value, 'decoded size or encoding')
    return raw


def remaining(ts):
    dt = datetime.fromisoformat(ts.replace('Z', '+00:00'))
    need((dt - datetime.now(timezone.utc)).total_seconds() >= 3600, 'less than one hour remaining')


def verify_owner(raw, signature):
    # Reject appended text and opaque reserved bytes, even if OpenSSH ignores them.
    armor = signature.splitlines()
    need(len(armor)>=3 and armor[0]==b'-----BEGIN SSH SIGNATURE-----' and armor[-1]==b'-----END SSH SIGNATURE-----',
         'owner signature armor')
    wire = decode_bytes(b''.join(armor[1:-1]).decode('ascii'),1024)
    def field(value):
        return len(value).to_bytes(4,'big')+value
    key = base64.b64decode(OWNER_KEY.split()[1])
    prefix = (b'SSHSIG'+(1).to_bytes(4,'big')+field(key)+field(b'pages-bootstrap-v1')+
              field(b'')+field(b'sha512')+(83).to_bytes(4,'big')+field(b'ssh-ed25519')+(64).to_bytes(4,'big'))
    need(wire.startswith(prefix) and len(wire)==len(prefix)+64, 'owner key or namespace')
    fp = encode_bytes(hashlib.sha256(base64.b64decode(OWNER_KEY.split()[1])).digest()).rstrip('=')
    need('SHA256:' + fp == OWNER_FP, 'owner fingerprint')
    with tempfile.TemporaryDirectory() as tmp:
        allowed, sig = Path(tmp)/'allowed_signers', Path(tmp)/'signature'
        allowed.write_text(f'{OWNER} namespaces="pages-bootstrap-v1" {OWNER_KEY}\n')
        sig.write_bytes(signature)
        result = subprocess.run(['/usr/bin/ssh-keygen','-Y','verify','-f',str(allowed),'-I',OWNER,
                                 '-n','pages-bootstrap-v1','-s',str(sig)], input=raw, capture_output=True)
        need(result.returncode == 0, 'owner SSH signature')


def bootstrap_input(data, historical=False):
    need(data.get('phase') == 'bootstrap' and not data.get('proof_run') and not data.get('candidate'),
         'first POST phase')
    need(len(compact(data).encode()) <= 65535, 'dispatch size')
    raw = decode_bytes(data['record'], 44000)
    sig = decode_bytes(data['signature'], 2048)
    verify_owner(raw, sig)  # Never parse or canonicalize first.
    doc = parse(raw.decode('utf-8'))
    need(set(doc) == {'purpose','schema','repo','ref','expires','pr','B','H','trial','tree','blobs',
                      'toolRevision','toolSha256','verifier','reviewSha256','ci','original','candidate',
                      'live','policySha256'} and doc['purpose']=='pages-bootstrap' and type(doc['schema']) is int
         and doc['schema']==1 and doc['repo']==REPO_ID and doc['ref']==MAIN_REF, 'public record schema')
    # A fixed set of public scalar fields only. No free-form metadata or encoded private content.
    need(compact(doc).encode() == raw, 'record encoding')
    need(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ',doc['expires']), 'record expiry')
    if not historical:
        remaining(doc['expires'])
    spec = inputs(dict(data,phase='postdeploy'))
    need(spec['B']==doc['B']==FIRST_BASE and doc['pr']==spec['pr'] and spec['pr']>586
         and doc['H']==spec['H'] and doc['H']!='b4f68e08000d03e14b1165f323fc20038882e319', 'approved PR Base Head')
    for k in ('trial','tree','toolRevision'):
        sha(doc[k])
    for k in ('reviewSha256','toolSha256','policySha256','candidate','live'):
        hex_digest(doc[k])
    need(type(doc['verifier']) is int and number(doc['verifier'])>0 and type(doc['pr']) is int,
         'verifier identity')
    need(set(doc['blobs'])==FIRST_FILES and all(sha(s) for s in doc['blobs'].values()), 'approved paths')
    need(set(doc['ci'])=={'run','attempt','job'} and all(type(x) is int and number(x) for x in doc['ci'].values()),
         'Head CI schema')
    need(type(doc['original'].get('attempt')) is int and doc['original']==dict(post=48243698521,attempt=1,job=148096809687,manifest=16254169960,
                               zip=FIRST_ZIP,member=FIRST_MEMBER), '#584 record')
    return spec, doc, dict(record=data['record'],signature=data['signature'],
                           recordSha256=digest(raw),signatureSha256=digest(sig))


def table_hash(rows):
    return document_digest({p:list(v) for p,v in rows.items()})


def original_584(api):
    post, job = pass_record(api,48243698521,'postdeploy',FIRST_BASE)
    start = exact_one(re.findall(r'(?m)^\S+ Starting evidence (\{[^\r\n]*\})\r?$',api.logs(job)), '#584 start')
    active = post['end']['active']
    need(job==148096809687 and post['attempt']==1 and post['pr']==584 and post['M']==FIRST_BASE
         and post['files']==78 and post['end']==parse(start)
         and post['prior']==dict(run=48240822214,attempt=1,job=148087162766)
         and [active[k] for k in ('sha','pages','attempt','build','deploy','deployment','status')]==
         [FIRST_BASE,48243396364,1,148095772783,148096171372,8401582450,24325366987], '#584 POST')
    run = api.get('/actions/runs/48243396364')
    run_identity(run,'.github/workflows/pages.yml',FIRST_BASE,{'workflow_run'})
    finished(run,'#584 Pages')
    rows = jobs(api,run)
    need(run['run_attempt']==1 and successful_job(rows,run,'build')['id']==active['build']
         and successful_job(rows,run,'deploy')['id']==active['deploy'], '#584 jobs')
    meta = artifact(api,16254169960,'pages-source-manifest-'+FIRST_BASE,run)
    need(meta==active['manifest'] and meta['expires_at']=='2026-12-23T06:24:34Z'
         and meta['digest']=='sha256:'+FIRST_ZIP, '#584 manifest pin')
    remaining(meta['expires_at'])
    # Never request the expired #584 Pages archive, including metadata.
    raw = unzip(api.download('/actions/artifacts/16254169960/zip'),meta,'public-site-manifest.json')
    need(digest(raw)==FIRST_MEMBER,'#584 member')
    return table(raw,FIRST_BASE),meta['expires_at']


def strict_main(api):
    rules = api.get('/rules/branches/main')
    required = exact_one((x for x in rules if x['type']=='required_status_checks'), 'required checks')
    params = required['parameters']
    need(required['ruleset_id']==25198308 and params['strict_required_status_checks_policy'] is True
         and dict(context='validate',integration_id=15368) in params['required_status_checks']
         and {'non_fast_forward','deletion'} <= {x['type'] for x in rules}, 'strict validate')
    tag = api.get('/rulesets/29398230')
    need(tag['target']=='tag' and tag['enforcement']=='active' and tag.get('bypass_actors')==[]
         and tag['conditions']==dict(ref_name=dict(exclude=[],include=['refs/tags/pages-proof-bootstrap-v1-*']))
         and {x['type'] for x in tag['rules']}=={'deletion','non_fast_forward','update'}, 'tag protection')


def checkout_sha(log):
    return exact_one(re.findall(r'(?m)^\S+ \[command\]/usr/bin/git log -1 --format=%H\r?\n\S+ ([0-9a-f]{40})\r?$',log),
                     'checkout log')


def installation(api,spec,doc):
    strict_main(api)
    refs(api,spec)
    pr = api.get(f"/pulls/{spec['pr']}")
    need(pr['user']['id']!=doc['verifier'], 'independent verifier')
    # Only the independently authorized owner record binds the external verifier
    # and review hashes. Neither can be inferred from a successful Actions run.
    for rev in (doc['trial'],spec['M']):
        obj = api.get('/git/commits/'+rev)
        need(obj['sha']==rev and [p['sha'] for p in obj['parents']]==[spec['B'],spec['H']]
             and obj['tree']['sha']==doc['tree'], 'merge parents or trial tree')
    diff = api.get(f"/compare/{spec['B']}...{spec['M']}")
    files = diff['files']
    need(len(files)==len(FIRST_FILES) and all(f['status']=='modified' for f in files)
         and {f['filename']:f['sha'] for f in files}==doc['blobs'], 'installation blobs')
    ci = doc['ci']
    path = f"/actions/workflows/ci.yml/runs?head_sha={spec['H']}&event=pull_request&per_page=1"
    run = exact_one(api.get(path)['workflow_runs'],'latest Head CI')
    need(run['id']==ci['run'] and run['run_attempt']==ci['attempt'] and run['head_sha']==spec['H']
         and run['path']=='.github/workflows/ci.yml' and run['event']=='pull_request'
         and run['repository']['id']==run['head_repository']['id']==REPO_ID, 'approved Head CI')
    finished(run,'Head CI')
    job = successful_job(jobs(api,run),run,'validate')
    log = api.logs(job['id']).split('##[group]Run actions/setup-node@',1)[0]
    need(job['id']==ci['job'] and checkout_sha(log)==doc['trial']
         and f"+{doc['trial']}:refs/remotes/pull/{doc['pr']}/merge" in log, 'Head trial checkout')
    check_id = number(job['check_run_url'].removeprefix(API+'/check-runs/'))
    check = api.get(f'/check-runs/{check_id}')
    finished(check,'required Head check')
    need(check['id']==check_id and check['app']['id']==15368 and check['head_sha']==spec['H'] and check['name']=='validate'
         and check['details_url']==f"{WEB}/actions/runs/{run['id']}/job/{job['id']}", 'Head integration')


def signing_job(api,spec,run_id,attempt,completed=False):
    run = api.get(f'/actions/runs/{number(run_id)}')
    run_identity(run,WORKFLOW,spec['M'],{'workflow_dispatch'})
    need(run['id']==run_id and run['run_attempt']==attempt==1 and run['actor']['id']==OWNER_ID
         and run['triggering_actor']['id']==OWNER_ID, 'first signer attempt or actor')
    job = exact_one((j for j in jobs(api,run) if j['name']==FIRST_JOB), 'unique first signer')
    need(job['run_id']==run_id and job['run_attempt']==attempt and job['head_sha']==spec['M']
         and job['runner_group_name']=='GitHub Actions' and job['labels']==['ubuntu-latest']
         and job['runner_name'].startswith('GitHub Actions '), 'signer job identity')
    if completed:
        finished(run,'first POST result')
        finished(job,'signer job result')
        need(checkout_sha(api.logs(job['id']))==spec['M'],'signer checkout')
    else:
        need(job['status']==run['status']=='in_progress','signer not running')
    return dict(run=run_id,attempt=attempt,job=number(job['id']),revision=spec['M'],actor=OWNER_ID)


def bootstrap_state(api,spec,doc,signer):
    installation(api,spec,doc)
    need(signing_job(api,spec,signer['run'],signer['attempt'])==signer, 'signer job changed')
    current = deployment(api,spec['M'])
    run = api.get(f"/actions/runs/{current['pages']}")
    need(run['event']=='workflow_run' and run['run_attempt']==current['attempt'], 'Pages event or attempt')
    log = api.logs(current['build'])
    cause = parse(exact_one(re.findall(r'(?m)^\S+ PAGES_PUSH_CAUSE (\{[^\r\n]*\})\r?$',log), 'Pages cause'))
    need(checkout_sha(log)==spec['M'] and cause['revision']==cause['checkout']==spec['M']
         and cause['pages']==current['pages'] and cause['attempt']==current['attempt'], 'Pages checkout or revision')
    core = verify_core(api,spec['M'])
    need(cause['ci']==core, 'Pages cause is not current push CI')
    validate = api.get(f"/actions/jobs/{number(core['validate'])}")
    check_id = number(validate['check_run_url'].removeprefix(API+'/check-runs/'))
    current_check = api.get(f'/check-runs/{check_id}')
    finished(current_check,'push check conclusion')
    need(validate['run_id']==core['run'] and validate['run_attempt']==core['attempt']
         and current_check['id']==check_id and current_check['app']['id']==15368 and current_check['name']=='validate'
         and current_check['head_sha']==spec['M'] and current_check['details_url']==
         f"{WEB}/actions/runs/{core['run']}/job/{core['validate']}", 'push integration')
    for key in ('archive','manifest'):
        remaining(current[key]['expires_at'])
    return dict(active=current,core=core,signer=signer)


def five_sets(api,spec,doc,state,inner=None):
    original,expires = original_584(api)
    active = state['active']
    meta = active['manifest']
    source = unzip(api.download(f"/actions/artifacts/{meta['id']}/zip"),meta,'public-site-manifest.json')
    archive = active['archive']
    need(archive['id']!=16254174905, 'historical Pages archive forbidden')
    files = unpack(unzip(api.download(f"/actions/artifacts/{archive['id']}/zip"),archive,'artifact.tar'))
    rows = fingerprint(files)
    need(rows==table(source,spec['M']), 'upload or Pages manifest')
    if inner is not None:
        need(inner==source and table(inner,spec['M'])==rows,'signed manifest bytes')
    need(rows==original and len(rows)==78, '#584 approved public bytes')
    need(table_hash(rows)==doc['candidate']==doc['live'], 'independent candidate or live digest')
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(live_file,files.items()))
    for ref in (meta,archive):
        remaining(ref['expires_at'])
    remaining(expires)
    remaining(doc['expires'])
    return source


def result_tag(spec):
    return f"pages-proof-bootstrap-v1-{REPO_ID}-{spec['pr']}-{spec['M']}"


def tag_message(spec,transport,signer):
    return compact(dict(result=result_tag(spec),recordSha256=transport['recordSha256'],
                        signatureSha256=transport['signatureSha256'],signer=signer))


def read_tag(api,spec,message):
    tag = result_tag(spec)
    ref = api.get('/git/ref/tags/'+tag)
    need(ref['ref']=='refs/tags/'+tag and ref['object']['type']=='tag','annotated tag ref')
    obj = api.get('/git/tags/'+sha(ref['object']['sha']))
    need(obj['sha']==ref['object']['sha'] and obj['tag']==tag and obj['message'].rstrip('\n')==message
         and obj['object']['type']=='commit' and obj['object']['sha']==spec['M'],'tag ownership')
    return obj['sha']


def no_draft(api,spec):
    releases = api.get('/releases?per_page=100')
    need(len(releases)<100 and all(r['tag_name']!=result_tag(spec) for r in releases),
         'existing release or incomplete history')


def claim(api,spec,message):
    tag = result_tag(spec)
    no_draft(api,spec)
    need(not api.get('/git/matching-refs/tags/'+tag), 'existing result ref')
    obj = api.create('/git/tags', dict(tag=tag,message=message,object=spec['M'],type='commit'))
    oid = sha(obj['sha'])
    # Never PATCH a ref. A conflict or timeout here terminates this invocation.
    ref = api.create('/git/refs',dict(ref='refs/tags/'+tag,sha=oid))
    need(ref['object']['sha']==oid==read_tag(api,spec,message),'tag create confirmation')
    return oid


class FirstPostAPI(GitHub):
    """Only called by the first POST job. No retry, ref update, overwrite or delete."""
    def request_once(self, method, path, body, status, upload=False):
        origin = 'https://uploads.github.com/repos/'+REPO if upload else API
        headers = dict(self.headers)
        headers['Content-Type'] = 'application/octet-stream' if upload else 'application/json'
        payload = body if upload else compact(body).encode()
        req = Request(origin+path, headers=headers, method=method, data=payload)
        try:
            with build_opener(NoRedirect).open(req,timeout=45) as response:
                need(response.status==status, 'unconfirmed GitHub write')
                return parse(response.read())
        except OSError:
            raise Failure('GitHub write conflict or unknown outcome; read only') from None

    def create(self,path,body):
        return self.request_once('POST',path,body,201)

    def upload(self,ident,name,raw):
        return self.request_once('POST',f'/releases/{number(ident)}/assets?name={name}',raw,201,True)

    def publish(self,ident):
        return self.request_once('PATCH',f'/releases/{number(ident)}',dict(draft=False,make_latest='false'),200)

    def asset(self,ident):
        old = self.headers
        try:
            self.headers = dict(old, Accept='application/octet-stream')
            return self.download(f'/releases/assets/{number(ident)}')
        finally:
            self.headers = old


def gh_attestation(raw,bundle,spec,signer):
    gh = Path(os.environ['RUNNER_TEMP'])/'proof-gh'
    need(digest(gh.read_bytes())==GH_PIN,'gh executable pin')
    need(subprocess.check_output([gh,'--version']).startswith(b'gh version 2.107.0 '),'gh version')
    with tempfile.TemporaryDirectory() as tmp:
        subject = Path(tmp)/SUBJECT
        proof = Path(tmp)/BUNDLE
        subject.write_bytes(raw)
        proof.write_bytes(bundle)
        args = [gh,'attestation','verify',subject,'--repo',REPO,'--bundle',proof,
                '--signer-workflow',REPO+'/'+WORKFLOW,'--signer-digest',spec['M'],
                '--source-ref',MAIN_REF,'--source-digest',spec['M'],'--deny-self-hosted-runners',
                '--predicate-type','https://slsa.dev/provenance/v1','--format','json']
        result = subprocess.run(args,capture_output=True)
    need(result.returncode==0,'attestation verification')
    item = exact_one(parse(result.stdout),'unique attestation')
    verified = item['verificationResult']
    cert = verified['signature']['certificate']
    signed = item['attestation']['bundle']
    need(signed==parse(bundle),'verified bundle binding')
    sub = exact_one(verified['statement']['subject'],'one signed subject')
    need(sub['name']==SUBJECT and sub['digest']==dict(sha256=digest(raw)),'final subject digest')
    uri = f"{WEB}/actions/runs/{signer['run']}/attempts/{signer['attempt']}"
    der = decode_bytes(signed['verificationMaterial']['certificate']['rawBytes'],32768)
    lines = subprocess.check_output(['openssl','asn1parse','-inform','DER'],input=der).decode().splitlines()
    for oid,key,value in [(15,'sourceRepositoryIdentifier',str(REPO_ID)),(20,'buildTrigger','workflow_dispatch'),
                          (21,'runInvocationURI',uri)]:
        index = exact_one((i for i,line in enumerate(lines) if line.endswith(f':1.3.6.1.4.1.57264.1.{oid}')),
                          'verified certificate extension')
        expected = bytes([12,len(value)])+value.encode()
        need(cert[key]==value and lines[index+1].endswith('[HEX DUMP]:'+expected.hex().upper()),
             'first signer certificate identity')


def first_envelope(spec,state,transport,manifest):
    return compact(dict(schemaVersion=1,repositoryId=REPO_ID,sourceSha=spec['M'],sourceRef=MAIN_REF,
                        purpose='pages-bootstrap',bootstrap=transport,epoch=state,
                        manifestBytesBase64=encode_bytes(manifest),manifestSha256=digest(manifest))).encode()


def verified_inner(raw,bundle,spec,state,transport):
    gh_attestation(raw,bundle,spec,state['signer'])
    data = parse(raw)
    inner = decode_bytes(data['manifestBytesBase64'],1024*1024)
    need(raw==first_envelope(spec,state,transport,inner),'signed envelope binding')
    return inner


def assets(api,release,pair):
    ident = number(release['id'])
    rows = api.get(f'/releases/{ident}/assets?per_page=100')
    need(len(rows)==2 and {a['name'] for a in rows}==set(pair),'exact release assets')
    ids = {}
    for a in rows:
        name = a['name']
        need(a['state']=='uploaded' and a['size']==len(pair[name])
             and a['digest']=='sha256:'+digest(pair[name]) and api.asset(a['id'])==pair[name], 'asset byte binding')
        ids[name] = dict(id=number(a['id']),digest=a['digest'])
    return ids


def publish_pair(api,spec,pair,message,oid):
    tag = result_tag(spec)
    no_draft(api,spec)
    draft = api.create('/releases',dict(tag_name=tag,target_commitish=spec['M'],name=tag,draft=True,
                                        generate_release_notes=False))
    need(draft['draft'] is True and draft['tag_name']==tag and not draft['assets'],'new release draft')
    ident = number(draft['id'])
    uploaded_ids = {n:api.upload(ident,n,pair[n])['id'] for n in (SUBJECT,BUNDLE)}
    pins = assets(api,draft,pair)
    existing = api.get('/releases?per_page=100')
    need(len(existing)<100 and [r['id'] for r in existing if r['tag_name']==tag]==[ident], 'ambiguous draft')
    need(uploaded_ids=={n:v['id'] for n,v in pins.items()},'draft asset IDs')
    strict_main(api)
    need(read_tag(api,spec,message)==oid,'tag before publication')
    result = api.publish(ident)
    need(result['id']==ident and result['immutable'] is True and not result['draft'],'immutable publication')
    return ident,pins


def read_release(api,spec,ident,pair,pins):
    release = api.get(f'/releases/{number(ident)}')
    need(release['id']==ident and release['immutable'] is True and release['draft'] is False
         and release['tag_name']==result_tag(spec) and assets(api,release,pair)==pins, 'immutable readback')


def first_post(api,data,run_id,attempt,folder,publish=False):
    spec,doc,transport = bootstrap_input(data)
    signer = signing_job(api,spec,run_id,attempt)
    message = tag_message(spec,transport,signer)
    path = folder/SUBJECT
    lock = folder/'claim.json'
    if not publish:
        need(not path.exists() and not lock.exists(), 'prior local issuance')
        start = bootstrap_state(api,spec,doc,signer)
        source = five_sets(api,spec,doc,start)
        need(bootstrap_state(api,spec,doc,signer)==start,'epoch before claim')
        remaining(doc['expires'])
        remaining('2026-12-23T06:24:34Z')
        oid = claim(api,spec,message)
        raw = first_envelope(spec,start,transport,source)
        with lock.open('xb') as out:
            out.write(compact(dict(oid=oid,digest=digest(raw),signer=signer)).encode())
        with path.open('xb') as out:
            out.write(raw)
        need(digest(path.read_bytes())==digest(raw) and read_tag(api,spec,message)==oid,'pre-sign ownership')
        print('First POST subject SHA256 '+digest(raw))
        return
    prior = parse(lock.read_bytes())
    raw = path.read_bytes()
    need(prior['signer']==signer and prior['oid']==read_tag(api,spec,message),'claiming signer only')
    need(digest(raw)==prior['digest'],'final subject digest')
    bundle = (folder/BUNDLE).read_bytes()
    state = bootstrap_state(api,spec,doc,signer)
    inner = verified_inner(raw,bundle,spec,state,transport)
    five_sets(api,spec,doc,state,inner)
    need(state==bootstrap_state(api,spec,doc,signer) and read_tag(api,spec,message)==prior['oid'],'prepublish epoch')
    remaining(doc['expires'])
    remaining('2026-12-23T06:24:34Z')
    pair = {SUBJECT:raw,BUNDLE:bundle}
    ident,pins = publish_pair(api,spec,pair,message,prior['oid'])
    read_release(api,spec,ident,pair,pins)
    verified_inner(raw,bundle,spec,state,transport)
    five_sets(api,spec,doc,state,inner)
    need(state==bootstrap_state(api,spec,doc,signer) and read_tag(api,spec,message)==prior['oid'],'final epoch')
    remaining(doc['expires'])
    remaining('2026-12-23T06:24:34Z')
    receipt = dict(**spec,signer=signer,tag=result_tag(spec),object=prior['oid'],release=ident,assets=pins,
                   recordSha256=transport['recordSha256'],signatureSha256=transport['signatureSha256'],
                   envelopeSha256=prior['digest'],state=state,files=78,http200=78,differences=0)
    print(FIRST_MARK+compact(receipt))


def pages_cause(api,env,event):
    cause = event['workflow_run']
    revision = sha(env['GITHUB_SHA'])
    need(env['GITHUB_EVENT_NAME']=='workflow_run' and event['action']=='completed'
         and env['GITHUB_WORKFLOW_SHA']==revision and env['GITHUB_REF']==MAIN_REF
         and env['GITHUB_REF_PROTECTED']=='true' and env['GITHUB_REPOSITORY']==REPO
         and env['GITHUB_WORKFLOW_REF']==REPO+'/.github/workflows/pages.yml@'+MAIN_REF
         and event['repository']['id']==REPO_ID, 'protected Pages revision')
    run_identity(cause,'.github/workflows/ci.yml',revision,{'push'})
    finished(cause,'Pages cause failed')
    checkout = subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    core = verify_core(api,revision)
    need(checkout==revision and core['run']==cause['id'] and core['attempt']==cause['run_attempt'],
         'Pages actual push cause')
    return dict(revision=revision,checkout=checkout,pages=number(env['GITHUB_RUN_ID']),
                attempt=number(env['GITHUB_RUN_ATTEMPT']),ci=core)


def read_completed(api,run_id):
    # A read cannot produce a new receipt or rescue a partially completed attempt.
    run = api.get(f'/actions/runs/{number(run_id)}')
    revision = sha(run['head_sha'])
    signer = signing_job(api,dict(M=revision),run_id,1,completed=True)
    log = api.logs(signer['job'])
    line = exact_one(re.findall(r'(?m)^\S+ '+FIRST_MARK+r'(\{[^\r\n]*\})\r?$',log),'first POST receipt')
    record = parse(line)
    need(record['signer']==signer and record['M']==record['W']==revision and record['phase']=='postdeploy'
         and (record['files'],record['http200'],record['differences'])==(78,78,0), 'completed first POST')
    pins = record['assets']
    need(set(pins)=={SUBJECT,BUNDLE}, 'two asset pins')
    pair = {n:api.asset(pins[n]['id']) for n in pins}
    raw = pair[SUBJECT]
    need(digest(raw)==record['envelopeSha256'],'recorded envelope digest')
    gh_attestation(raw,pair[BUNDLE],record,signer)
    env = parse(raw)
    data = dict(phase='bootstrap',pr=record['pr'],base=record['B'],head=record['H'],merged=revision,
                record=env['bootstrap']['record'],signature=env['bootstrap']['signature'])
    spec,doc,transport = bootstrap_input(data,historical=True)
    state = record['state']
    need(record['recordSha256']==transport['recordSha256'] and record['signatureSha256']==transport['signatureSha256']
         and state['signer']==signer and record['tag']==result_tag(spec),'completed lineage')
    inner = decode_bytes(env['manifestBytesBase64'],1024*1024)
    need(raw==first_envelope(spec,state,transport,inner),'recorded signed envelope')
    rows = table(inner,revision)
    need(table_hash(rows)==doc['candidate']==doc['live'] and len(rows)==78,'recorded baseline')
    def reread():
        installation(api,spec,doc)
        need(signing_job(api,spec,run_id,1,completed=True)==signer,'completed signer')
        need(record['object']==read_tag(api,spec,tag_message(spec,transport,signer)), 'completed tag')
        read_release(api,spec,record['release'],pair,pins)
        active = state['active']
        dep = exact_one(api.get('/deployments?environment=github-pages&per_page=1'),'latest deployment')
        status = exact_one(api.get(f"/deployments/{active['deployment']}/statuses?per_page=1"),'latest status')
        need(dep['sha']==revision and dep['id']==active['deployment'] and status['id']==active['status']
             and status['state']=='success' and status['environment_url']==SITE
             and status['log_url']==f"{WEB}/actions/runs/{active['pages']}/job/{active['deploy']}",'current deployment')
        pages = api.get(f"/actions/runs/{active['pages']}")
        run_identity(pages,'.github/workflows/pages.yml',revision,{'workflow_run'})
        finished(pages,'current Pages')
        job_list = jobs(api,pages)
        need(pages['run_attempt']==active['attempt'] and successful_job(job_list,pages,'build')['id']==active['build']
             and successful_job(job_list,pages,'deploy')['id']==active['deploy']
             and verify_core(api,revision)==state['core'],'current Pages and push CI')
    def measure(item):
        name,(length,expected) = item
        body = read_ok(SITE+quote(name,safe='/'),{'Accept-Encoding':'identity','Cache-Control':'no-cache'},
                       'readback live',length)
        need(len(body)==length and digest(body)==expected,'readback bytes')
    reread()
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(measure,rows.items()))
    reread()
    print('Read-only first POST verification '+digest(line.encode()))


def bootstrap_command(command):
    env = os.environ
    event = parse(Path(env['GITHUB_EVENT_PATH']).read_bytes())
    if command=='pages-cause':
        print('PAGES_PUSH_CAUSE '+compact(pages_cause(GitHub(),env,event)))
        return
    data = event['inputs']
    revision = sha(data['merged'])
    need(env['GITHUB_REPOSITORY']==REPO and env['GITHUB_REPOSITORY_ID']==str(REPO_ID)
         and env['GITHUB_EVENT_NAME']=='workflow_dispatch' and env['GITHUB_JOB']=='bootstrap'
         and event['repository']['id']==REPO_ID and event['repository']['default_branch']=='main'
         and event['ref'] in ('main',MAIN_REF) and env['GITHUB_REF']==MAIN_REF
         and env['GITHUB_WORKFLOW_REF']==f'{REPO}/{WORKFLOW}@{MAIN_REF}' and env['GITHUB_REF_PROTECTED']=='true'
         and env['GITHUB_SHA']==env['GITHUB_WORKFLOW_SHA']==revision
         and subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()==revision, 'first POST execution')
    first_post(FirstPostAPI(),data,number(env['GITHUB_RUN_ID']),number(env['GITHUB_RUN_ATTEMPT']),
               Path(env['RUNNER_TEMP']),command=='bootstrap-publish')


def compare():
    env = os.environ
    event = parse(Path(env["GITHUB_EVENT_PATH"]).read_bytes())
    data = event["inputs"]
    need(not data.get('record') and not data.get('signature'), 'bootstrap input in normal phase')
    spec = inputs(data)
    need(env["GITHUB_REPOSITORY"] == REPO and env["GITHUB_REPOSITORY_ID"] == str(REPO_ID)
         and env["GITHUB_EVENT_NAME"] == "workflow_dispatch" and event["repository"]["default_branch"] == "main"
         and env["GITHUB_REF"] == "refs/heads/main" and event["ref"] in ("main", "refs/heads/main") and env["GITHUB_REF_PROTECTED"] == "true"
         and env["GITHUB_WORKFLOW_REF"] == f"{REPO}/{WORKFLOW}@refs/heads/main"
         and env["GITHUB_WORKFLOW_SHA"] == env["GITHUB_SHA"] == spec["W"], "execution identity")
    api = GitHub()
    run = api.get(f"/actions/runs/{number(env['GITHUB_RUN_ID'])}")
    run_identity(run, WORKFLOW, spec["W"], {"workflow_dispatch"})
    need(run["run_attempt"] == number(env["GITHUB_RUN_ATTEMPT"]), "execution attempt")
    raw = data.get("candidate", "").encode("utf-8")
    pre = spec["phase"] == "premerge"
    print("Comparison request " + compact(dict(**spec, run=run["id"], attempt=run["run_attempt"])), flush=True)
    recovery = None
    if not pre and raw and spec["pr"] == 417 and spec["B"] == MERGE_416:
        end, prior, count, recovery = recovery_run(api, spec, data, run, raw)
    else:
        need(not data.get("merged") if pre else not raw, "unexpected phase input")
        candidate = table(raw, spec["H"]) if pre else None
        pin, prior = prior_pin(api, spec, data.get("proof_run"))
        start = snapshot(api, spec, pin)
        print("Starting evidence " + compact(start), flush=True)
        count = compare_packages(api, start, candidate)
        end = snapshot(api, spec, pin)
        same_state(start, end)
    result = dict(**spec, repo=REPO_ID, ref=env["GITHUB_REF"], run=run["id"], attempt=run["run_attempt"],
                  prior=prior, candidate_sha256=digest(raw) if pre else None, end=end, files=count,
                  http200=count, differences=0, completed_utc=datetime.now(timezone.utc).isoformat())
    if recovery is not None:
        result["recovery"] = recovery
    print(RECEIPT + compact(result))
    with open(env["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        print(f"## {spec['phase']} PASS\n\n{count} files matched. {count} live HTTP 200. Zero differences.\n",
              "```json", json.dumps(result, indent=2), "```", sep="\n", file=summary)


def candidate_bytes(head, actual):
    return compact(dict(schemaVersion=1, sourceSha=head, files=[
        dict(path=p, bytes=size, sha256=h) for p, (size, h) in sorted(actual.items())
    ])).encode()


def candidate_input(args):
    """Use both manifests of the same output directory from the clean Head checkout."""
    def git(*parts):
        return subprocess.check_output(["git", "-C", args.checkout, *parts]).decode().strip()
    head = sha(args.head)
    need(git("rev-parse", "HEAD") == head and not git("status", "--porcelain"), "candidate checkout")
    rows = table(args.build_manifest.read_bytes(), head)
    need(rows == table(args.verify_manifest.read_bytes(), head), "candidate build/verify manifests")
    actual = {}
    need(args.directory.is_dir() and not args.directory.is_symlink(), "candidate directory")
    for path in args.directory.rglob("*"):
        need(not path.is_symlink(), "candidate symlink")
        if path.is_dir():
            continue
        need(path.is_file(), "candidate special file")
        raw = path.read_bytes()
        actual[path_name(path.relative_to(args.directory).as_posix())] = (len(raw), digest(raw))
    need(actual == rows, "candidate disk contents")
    raw = candidate_bytes(head, actual)
    need(len(raw) < 65535, "candidate exceeds dispatch limit")
    with args.output.open("xb") as f:
        f.write(raw)
    print(f"Candidate {head} files {len(actual)} SHA-256 {digest(raw)}")


class CloudGitHub:
    """Read metadata with gh; supply provider-fetched job logs when Cloud redirects are restricted."""
    def __init__(self, log_dir):
        self.log_dir = log_dir

    def get(self, path):
        return parse(subprocess.check_output(["gh", "api", "repos/" + REPO + path], stderr=subprocess.DEVNULL))

    def logs(self, job):
        if self.log_dir:
            return (self.log_dir / f"{number(job)}.log").read_text(encoding="utf-8-sig")
        return GitHub().logs(job)


def accept(args):
    spec = inputs(vars(args))
    api = CloudGitHub(args.job_logs)
    record, job_id = pass_record(api, args.run, spec["phase"], spec["W"])
    need(all(record[k] == v for k, v in spec.items()), "handoff PR/Base/Head/Main")
    if args.phase == "premerge":
        need(args.candidate and digest(args.candidate.read_bytes()) == record["candidate_sha256"],
             "Cloud/runner candidate digest")
        # Immediately before submitting a merge guarded by full H. Even a
        # same-SHA redeploy must produce a new premerge receipt.
        end = record["end"]
        same_state(end, snapshot(api, spec, end["baseline"]))
    print(f"{WEB}/actions/runs/{record['run']}/job/{job_id}")
    print(compact(record))


def test_recovery():
    """Exercise the production CLI paths using local API, ZIP, job-log and HTTP fixtures."""
    import runpy
    from contextlib import ExitStack, redirect_stdout
    from tempfile import TemporaryDirectory
    from unittest.mock import patch

    fixtures = runpy.run_path(str(Path(__file__).with_name("test-verify-public-byte-parity.py")))
    v = fixtures["v"]
    api = fixtures["Fixture"]()
    response = fixtures["Response"]
    head, merged, tested, tree = (c * 40 for c in "abcd")
    files = {f"file-{i}": str(i).encode() for i in range(78)}
    baseline, active = api.pair(BASE_415, files), api.pair(merged, files)
    api_docs, log = {}, {}
    api.get, api.logs = api_docs.__getitem__, log.__getitem__
    main = dict(protected=True, commit=dict(sha=merged))
    pr = dict(number=417, state="closed", merged=True, merge_commit_sha=merged, merged_at="2026-12-03T11:00:00Z",
              base=dict(ref="main", sha=MERGE_416, repo=dict(id=REPO_ID)),
              head=dict(ref="feature", sha=head, repo=dict(id=REPO_ID)))
    api_docs.update({"": dict(id=REPO_ID, full_name=REPO, default_branch="main"), "/branches/main": main,
                     "/pulls/417": pr, "/rules/branches/main": [
                         dict(type="required_status_checks", parameters=dict(strict_required_status_checks_policy=True,
                              required_status_checks=[dict(context="validate", integration_id=15368)]))]})
    for revision in (tested, merged, MERGE_416):
        parents = [BASE_415, HEAD_416] if revision == MERGE_416 else [MERGE_416, head]
        commit = dict(sha=revision, tree=dict(sha=tree), parents=[dict(sha=p) for p in parents])
        api_docs["/git/commits/" + revision] = api_docs["/commits/" + revision] = commit
    diff = [dict(filename=p, status=op, sha=hashlib.sha1(p.encode()).hexdigest()) for p, op in RECOVERY_DIFF.items()]
    api_docs[f"/compare/{MERGE_416}...{head}"] = dict(status="ahead", merge_base_commit=dict(sha=MERGE_416), files=diff)
    api_docs["/git/trees/" + tree + "?recursive=1"] = dict(sha=tree, truncated=False, tree=[
        dict(type="blob", path=f["filename"], mode="100644", sha=f["sha"]) for f in diff])

    def workflow(run_id, job_id, job_name, revision, path=WORKFLOW, event="workflow_dispatch"):
        repo = dict(id=REPO_ID)
        actor = dict(id=RECORDER)
        run = dict(id=run_id, run_attempt=1, name=job_name, path=path, head_sha=revision, head_branch="main",
                   status="completed", conclusion="success", repository=repo, head_repository=repo, event=event,
                   workflow_id=RECOVERY_WORKFLOW, actor=actor, triggering_actor=actor)
        job = dict(id=job_id, run_id=run_id, run_attempt=1, name=job_name, head_sha=revision,
                   status="completed", conclusion="success", completed_at="2026-12-03T09:00:00Z",
                   steps=[dict(name=STEP, status="completed", conclusion="success")])
        api_docs[f"/actions/runs/{run_id}"] = run
        api_docs[f"/actions/runs/{run_id}/attempts/1/jobs?per_page=100"] = dict(total_count=1, jobs=[job])
        return run, job

    old_ci_path = f"/actions/workflows/ci.yml/runs?head_sha={MERGE_416}&event=push&branch=main&per_page=100"
    api_docs[old_ci_path] = dict(total_count=0, workflow_runs=[])
    for receipt_id, phase, original_pr in ((POST_415, "postdeploy", 415), (PRE_416, "premerge", 416)):
        workflow(receipt_id["run"], receipt_id["job"], JOB, BASE_415)
        original = dict(repo=REPO_ID, run=receipt_id["run"], attempt=1, phase=phase, pr=original_pr,
                        W=BASE_415, ref="refs/heads/main", differences=0, files=78, http200=78,
                        end=dict(active=baseline))
        if original_pr == 415:
            original.update(M=BASE_415, B="36aa4c2a558cadde239c9fa254e4341ec6ed7cc9",
                            H="c6783e94ea19ccbbd20443db6a867b68a4b4d82b",
                            prior=dict(run=46919865901, attempt=1, job=143598011152))
        else:
            original.update(M="", B=BASE_415, H=HEAD_416, prior=POST_415)
        log[receipt_id["job"]] = "time " + RECEIPT + compact(original)
    ci_run, ci_job = workflow(10, 20, "validate", head, ".github/workflows/ci.yml", "pull_request")
    ci_run.update(head_branch="feature", pull_requests=[])
    ci_job["check_run_url"] = API + "/check-runs/20"
    check = dict(id=20, name="validate", app=dict(id=15368), head_sha=head, status="completed", conclusion="success",
                 details_url=WEB + "/actions/runs/10/job/20")
    log[20] = ("time ##[group]Run actions/checkout@v4\ntime fetch +" + tested + ":refs/remotes/pull/417/merge\n"
               "time [command]/usr/bin/git log -1 --format=%H\ntime " + tested + "\ntime ##[group]Run actions/setup-node@v4")
    core_run, _ = workflow(11, 21, "validate", merged, ".github/workflows/ci.yml", "push")
    api_docs[f"/actions/workflows/ci.yml/runs?head_sha={merged}&event=push&branch=main&per_page=1"] = dict(workflow_runs=[core_run])
    core = dict(run=11, attempt=1, validate=21)
    for pair, dep, pages in ((baseline, 30, 40), (active, 31, 41)):
        rev = pair["sha"]
        deploy = dict(id=dep, sha=rev, ref="main", environment="github-pages", performed_via_github_app=dict(id=15368))
        status = dict(id=dep+100, state="success", environment_url=SITE, log_url=f"{WEB}/actions/runs/{pages}/job/{pages+200}")
        api_docs[f"/deployments/{dep}"] = deploy
        api_docs[f"/deployments/{dep}/statuses/{dep+100}"] = status
        if pair is active:
            api_docs["/deployments?environment=github-pages&per_page=1"] = [deploy]
            api_docs[f"/deployments/{dep}/statuses?per_page=1"] = [status]
        run, build = workflow(pages, pages+100, "build", rev, ".github/workflows/pages.yml", "workflow_run")
        j = api_docs[f"/actions/runs/{pages}/attempts/1/jobs?per_page=100"]
        j.update(total_count=2, jobs=[build, {**build, "name": "deploy", "id": pages+200}])
        pair.update(deployment=dep, status=status["id"], pages=pages, attempt=1, build=pages+100, deploy=pages+200)
        log[pages+100] = ""
        for key, name in (("archive", "github-pages"), ("manifest", "pages-source-manifest-" + rev)):
            meta = pair[key]
            meta.update(name=name, expired=False, expires_at=ARCHIVE_EXPIRY, run=pages)
            api_docs[f"/actions/artifacts/{meta['id']}"] = {**meta, "size_in_bytes": meta["size"], "workflow_run":
                dict(id=pages, head_sha=rev, head_branch="main", repository_id=REPO_ID, head_repository_id=REPO_ID)}
            log[pages+100] += f"time Artifact {name}.zip successfully finalized. Artifact ID {meta['id']}\n"
        log[pages+200] = f'time "artifact_id": {pair["archive"]["id"]},'
    # The archived synthetic receipts must contain the complete deployment objects.
    for item in (POST_415, PRE_416):
        obj = parse(log[item["job"]].split(RECEIPT)[1])
        obj["end"]["active"] = baseline
        log[item["job"]] = "time " + RECEIPT + compact(obj)
    rows = fingerprint(files)
    doc = dict(recovery=RECOVERY_MARK, repo=REPO_ID, pr=417, base=MERGE_416, head=head,
               files=[dict(path=f["filename"], operation=f["status"], mode="100644", blob=f["sha"])
                      for f in sorted(diff, key=lambda f: f["filename"])], tree=tree,
               pr_ci=dict(run=10, attempt=1, job=20, check=20, integration=15368, checkout=tested),
               required_reviews=[], review_sha256="1"*64, recorder=RECORDER, dispatcher=RECORDER,
               author_type="User", recorder_app=1144995, expires_at=ARCHIVE_EXPIRY, post415=POST_415, pre416=PRE_416, baseline=baseline,
               candidate_sha256=digest(candidate_bytes(head, rows)), table_sha256=document_digest(rows),
               public=dict(files=78, http200=78, differences=0))
    comment = dict(id=50, issue_url=API + "/issues/417", user=dict(id=306511590, type="User"), body=compact(doc),
                   performed_via_github_app=dict(id=1144995, slug="chatgpt-codex-connector"),
                   created_at="2026-12-03T10:00:00Z", updated_at="2026-12-03T10:00:00Z")
    api_docs["/issues/comments/50"] = comment
    envelope = dict(recovery=RECOVERY_MARK, comment=50, body_sha256=digest(comment["body"].encode()),
                    state_sha256=document_digest(dict(core=core, active=active)))
    raw = compact(envelope)
    data = dict(phase="postdeploy", pr="417", base=MERGE_416, head=head, merged=merged,
                proof_run=str(PRE_416["run"]), candidate=raw)
    first, _ = workflow(60, 70, JOB, merged)
    second, _ = workflow(61, 71, JOB, merged)
    listing = dict(total_count=1, workflow_runs=[first])
    api_docs[f"/actions/workflows/{RECOVERY_WORKFLOW}/runs?head_sha={merged}&event=workflow_dispatch&branch=main&per_page=100"] = listing
    now = [datetime.fromisoformat("2026-12-03T12:00:00Z")]

    class Clock(datetime):
        @classmethod
        def now(cls, tz=None):
            return now[0]

    live = dict(files)
    status_code = [200]
    def http_fixture(url, headers):
        if url == API + "/check-runs/20":
            assert headers == {}
            return response(compact(check).encode(), 200)
        assert url.startswith(SITE)
        return response(live[url.removeprefix(SITE)], status_code[0])

    def rejected(call, reason):
        try:
            call()
        except v.Failure as exc:
            assert reason in str(exc), (reason, str(exc))
        else:
            raise AssertionError("missing recovery rejection: " + reason)

    with ExitStack() as stack, TemporaryDirectory() as tmp:
        for name, value in (("GitHub", lambda: api), ("CloudGitHub", lambda _: api), ("datetime", Clock),
                            ("http", http_fixture), ("PIN_415_DIGEST", document_digest(baseline)),
                            ("TABLE_415_DIGEST", document_digest(rows))):
            stack.enter_context(patch.object(v, name, value))
        root = Path(tmp)
        event = root / "event"
        before = root / "saved-input"
        before.write_bytes(raw.encode())
        args = argparse.Namespace(phase="postdeploy", pr=417, base=MERGE_416, head=head, merged=merged,
                                  run=60, second_run=None, candidate=before, job_logs=None)
        stack.enter_context(patch.dict(os.environ, dict(GITHUB_REPOSITORY=REPO, GITHUB_REPOSITORY_ID=str(REPO_ID),
            GITHUB_EVENT_NAME="workflow_dispatch", GITHUB_REF="refs/heads/main", GITHUB_REF_PROTECTED="true",
            GITHUB_WORKFLOW_REF=f"{REPO}/{WORKFLOW}@refs/heads/main", GITHUB_WORKFLOW_SHA=merged, GITHUB_SHA=merged,
            GITHUB_RUN_ATTEMPT="1", GITHUB_EVENT_PATH=str(event), GITHUB_STEP_SUMMARY=str(root/"summary"))))

        def compare_run(run_id=61):
            event.write_text(compact(dict(repository=dict(default_branch="main"), ref="main", inputs=data)))
            os.environ["GITHUB_RUN_ID"] = str(run_id)
            out = io.StringIO()
            try:
                with redirect_stdout(out):
                    v.compare()
            except IsADirectoryError:
                assert Path(os.environ["GITHUB_STEP_SUMMARY"]) == root and RECEIPT in out.getvalue()
                raise
            except Exception:
                assert RECEIPT not in out.getvalue()
                raise
            finally:
                log[run_id+10] = "\n".join("time " + line for line in out.getvalue().splitlines())

        status_code[0] = 503
        rejected(lambda: compare_run(60), "HTTP 503")
        first["conclusion"] = "failure"
        status_code[0] = 200
        retry = io.StringIO()
        with redirect_stdout(retry):
            v.recovery_result(args)
        assert "One identical new dispatch is eligible" in retry.getvalue()
        # The receipt is printed before the GitHub step summary write fails.
        first.update(status="in_progress", conclusion=None)
        with patch.dict(os.environ, GITHUB_STEP_SUMMARY=str(root)):
            try:
                compare_run(60)
            except IsADirectoryError:
                first.update(status="completed", conclusion="failure")
            else:
                raise AssertionError("summary write should have failed")
        assert RECEIPT in log[70]
        rejected(lambda: v.pass_record(api, 60, "postdeploy", merged), "comparison run conclusion")
        outsider, _ = workflow(62, 72, JOB, merged)
        outsider.update(actor=dict(id=99), triggering_actor=dict(id=99), conclusion="failure")
        different, _ = workflow(63, 73, JOB, merged)
        with patch.dict(data, candidate=json.dumps(envelope)):
            compare_run(63)
        listing.update(total_count=3, workflow_runs=[different, outsider, first])
        with redirect_stdout(retry):
            v.recovery_result(args)
        assert retry.getvalue().count("One identical new dispatch is eligible") == 2
        with patch.dict(log, {73: "time job has no attributable request"}):
            rejected(lambda: v.recovery_result(args), "unresolved dispatch request")
        with patch.dict(log, {70: log[73]}):
            rejected(lambda: v.recovery_result(args), "unresolved dispatch request attribution")
        compare_run()
        listing.update(total_count=4, workflow_runs=[different, outsider, second, first])
        rejected(lambda: v.recovery_result(args), "reconcile matching recovery dispatch")
        args.second_run = 61
        handoff = io.StringIO()
        with redirect_stdout(handoff):
            v.recovery_result(args)
        assert compact(dict(first=60, second=61, input_sha256=digest(raw.encode()))) in handoff.getvalue()
        receipt = parse(handoff.getvalue().splitlines()[-1])
        assert receipt["prior"] == PRE_416 and receipt["recovery"]["input_sha256"] == digest(before.read_bytes())
        assert receipt["end"]["active"] == active and receipt["files"] == receipt["http200"] == 78
        assert "eligible" not in handoff.getvalue()
        next_pin, prior = v.prior_pin(api, dict(phase="premerge", B=merged), 61)
        assert next_pin == active and prior == dict(run=61, job=71, attempt=1)

        # A successful initial request is reused without offering a retry.
        compare_run(60)
        with patch.dict(first, conclusion="success"), patch.object(args, "second_run", None):
            first_handoff = io.StringIO()
            with redirect_stdout(first_handoff):
                v.recovery_result(args)
            assert parse(first_handoff.getvalue().splitlines()[-1])["run"] == 60 and "eligible" not in first_handoff.getvalue()
        status_code[0] = 503
        rejected(lambda: compare_run(60), "HTTP 503")
        status_code[0] = 200
        with patch.dict(second, conclusion="failure"):
            rejected(lambda: v.recovery_result(args), "second dispatch consumed")
        with patch.dict(envelope, comment=51):
            wrong = compact(envelope)
        with patch.dict(data, candidate=wrong), patch.dict(api_docs, {"/issues/comments/51": comment}):
            rejected(compare_run, "checkpoint provenance")

        # Same JSON values, different original dispatch bytes.
        alt = json.dumps(dict(reversed(list(envelope.items()))))
        assert parse(alt) == parse(raw) and alt != raw
        with patch.dict(data, candidate=alt):
            compare_run()
        rejected(lambda: v.recovery_result(args), "exact input")
        with patch.dict(data, proof_run="1"):
            rejected(compare_run, "dispatch identity")
        for target, changes, label in (
            (api_docs[old_ci_path], dict(total_count=1, workflow_runs=[dict(created_at=pr["merged_at"])]), "original #416"),
            (main, {"commit": dict(sha=head)}, "Main protection"),
            (pr["head"], {"sha": tested}, "PR CI"),
            (api_docs["/git/commits/"+merged], {"tree": dict(sha=merged)}, "parents/tree"),
            (check["app"], {"id": 1}, "validate integration"),
            (comment, {"body": comment["body"]+" "}, "checkpoint body"),
            (comment, {"issue_url": API+"/issues/416"}, "checkpoint provenance"),
            (comment["performed_via_github_app"], {"id": 15368}, "checkpoint provenance"),
            (comment["user"], {"id": 99}, "checkpoint provenance"),
            (comment["user"], {"type": "Bot"}, "checkpoint provenance"),
            (comment, {"performed_via_github_app": None}, "checkpoint provenance"),
            (second, {"actor": dict(id=1)}, "dispatch identity"),
            (second, {"run_attempt": 2}, "execution attempt"),
            (api_docs["/actions/artifacts/1"], {"expired": True}, "expiry"),
            (api_docs["/actions/artifacts/1"], {"digest": "sha256:"+"0"*64}, "deployment changed"),
            (api_docs["/deployments/31/statuses?per_page=1"][0], {"id": 1000}, "deployment pin"),
            (data, {"candidate": compact({**envelope, "state_sha256": "0"*64})}, "deployment pin"),
        ):
            with patch.dict(target, changes):
                rejected(compare_run, label)
        now[0] = datetime.fromisoformat(ARCHIVE_EXPIRY)
        rejected(compare_run, "checkpoint timing")
        now[0] = datetime.fromisoformat("2026-12-03T12:00:00Z")
        with patch.dict(live, {"file-0": b"changed"}):
            rejected(compare_run, "live bytes")
        # Even when both packages contain the identical 77/79-file set.
        for invalid in (dict(list(files.items())[1:]), {**files, "extra": b"x"}):
            with patch.object(v, "package", return_value=invalid):
                rejected(compare_run, "78-file candidate")
    print("Recovery 417 integration: PASS (interruption, identical retry, POST accept, next PRE, negative cases)")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="cmd", required=True)
    for name in ('pages-cause','bootstrap-prepare','bootstrap-publish'):
        commands.add_parser(name)
    commands.add_parser('bootstrap-read').add_argument('--run',type=int,required=True)
    commands.add_parser("test-recovery", help="offline #417 recovery integration regression")
    commands.add_parser("compare", help="trusted workflow_dispatch comparison")
    c = commands.add_parser("candidate", help="serialize independently enumerated clean Head output")
    for name in ("checkout", "directory", "build-manifest", "verify-manifest", "output"):
        c.add_argument("--" + name, required=True, type=Path)
    c.add_argument("--head", required=True)
    a = commands.add_parser("accept", help="authenticate a completed run and recheck a premerge receipt")
    a.add_argument("--phase", required=True, choices=["postdeploy", "premerge"])
    for name in ("pr", "base", "head", "run"):
        a.add_argument("--" + name, required=True)
    a.add_argument("--merged", default="")
    a.add_argument("--candidate", type=Path)
    a.add_argument("--job-logs", type=Path, help="trusted GitHub connector logs, named JOB_ID.log")
    r = commands.add_parser("recovery-result", help="authenticate/reuse a POST or reconcile a resolved first failure")
    r.set_defaults(phase="postdeploy", pr="417", base=MERGE_416)
    for name in ("head", "merged", "run"):
        r.add_argument("--" + name, required=True)
    r.add_argument("--second-run", help="actual second dispatch ID if consumed; never permits another request")
    r.add_argument("--candidate", required=True, type=Path, help="exact input saved before the first dispatch")
    r.add_argument("--job-logs", type=Path)
    args = cli.parse_args()
    if args.cmd == 'bootstrap-read':
        read_completed(FirstPostAPI(),args.run)
    elif args.cmd in ('pages-cause','bootstrap-prepare','bootstrap-publish'):
        bootstrap_command(args.cmd)
    elif args.cmd == "test-recovery":
        test_recovery()
    elif args.cmd == "candidate":
        candidate_input(args)
    elif args.cmd == "recovery-result":
        recovery_result(args)
    elif args.cmd == "accept":
        accept(args)
    else:
        compare()


if __name__ == "__main__":
    try:
        main()
    except Failure as exc:
        sys.exit(f"FAIL: {exc}")
    except Exception as exc:
        # Exceptions from HTTP clients can contain signed URLs or headers.
        trace = exc.__traceback__
        while trace.tb_next:
            trace = trace.tb_next
        sys.exit(f"FAIL: {type(exc).__name__} in {trace.tb_frame.f_code.co_name} line {trace.tb_lineno}")
