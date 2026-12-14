"""Read-only public byte comparison. Use --help for Cloud and Actions entry points."""

import argparse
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


def prior_pin(api, spec, proof, consumer=None):
    if not proof:
        need(spec["phase"] == "postdeploy" and spec["B"] == BOOT_SHA, "missing prior formal PASS")
        return BOOT, None
    pre = spec["phase"] == "premerge"
    prior, job = pass_record(api, proof, "postdeploy" if pre else "premerge", spec["B"])
    if pre:
        need(prior["M"] == spec["B"], "previous postdeploy Main")
        if prior.get("B") == BASE_584 and prior.get("pr") == APPROVED_PR:
            need((prior.get("prior") or {}).get("kind") == TRANSITION_584, "transition proof type")
            need(prior["run"] == number(proof), "transition prior run")
            return prior["end"]["active"], read584(api, prior, job, consumer)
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


# A single transition from #584, only AFTER an independently checked protected
# merge. This never issues a premerge receipt. The following PRE uses M's ZIP.
BASE_584 = "f74acb12ae78b00c374ac0d6d102e6c2b782c300"
POST_584 = dict(run=48243698521, attempt=1, job=148096809687)
POST_584_SHA256 = "6a9dbef9c7d15c3bf1ae06fcfb16a2b0d0a5e4b5101d491d8b0408400fb14680"
SOURCE_584 = "781a93b8b6ca4f073a97a12274252f61fd6835676a83a627d1a2f92fcfc1c8da"
TRANSITION_584 = "pages-584-technical-v1"


def margin584(meta):
    remaining = datetime.fromisoformat(meta["expires_at"]) - datetime.now(timezone.utc)
    need(remaining.total_seconds() >= 3600, "transition artifact expiry margin")


def checkout584(log):
    checkout, separator, _ = log.partition("##[group]Run actions/setup-node@")
    need(separator and "##[group]Run actions/checkout@" in checkout, "transition checkout boundary")
    pattern = r"(?m)^\S+ \[command\]/usr/bin/git log -1 --format=%H\r?\n\S+ ([0-9a-f]{40})\r?$"
    return exact_one(re.findall(pattern, checkout), "transition checkout SHA")


def source584(api):
    prior, job = pass_record(api, POST_584["run"], "postdeploy", BASE_584)
    need(job == POST_584["job"] and document_digest(prior) == POST_584_SHA256, "#584 POST pin")
    pin = prior["end"]["active"]
    pages = api.get(f"/actions/runs/{pin['pages']}")
    run_identity(pages, ".github/workflows/pages.yml", BASE_584, {"workflow_run"})
    finished(pages, "#584 Pages")
    tasks = jobs(api, pages)
    need(pages["id"] == pin["pages"] and pages["run_attempt"] == pin["attempt"]
         and all(successful_job(tasks, pages, k)["id"] == pin[k] for k in ("build", "deploy")),
         "#584 Pages jobs")
    build = api.logs(pin["build"])
    name = "pages-source-manifest-" + BASE_584
    need(checkout584(build) == BASE_584 and uploaded(build, name) == 16254169960, "#584 source upload")
    meta = artifact(api, 16254169960, name, pages)
    need(meta == pin["manifest"], "#584 manifest metadata")
    margin584(meta)
    return meta


def validate584(api, run, name):
    finished(run, name)
    job = successful_job(jobs(api, run), run, "validate")
    check_id = number(job["check_run_url"].removeprefix(API + "/check-runs/"))
    check = parse(read_ok(f"{API}/check-runs/{check_id}", {}, "public transition check"))
    finished(check, "transition check conclusion")
    need(check["id"] == check_id and check["app"]["id"] == 15368 and check["name"] == "validate"
         and check["head_sha"] == run["head_sha"] and check["details_url"] ==
         f"{WEB}/actions/runs/{run['id']}/job/{job['id']}", "transition validate integration")
    return job


# One-time machine evidence only. No human approval is inferred from dispatch.
APPROVED_PR, OPERATOR = 588, 306511590
PROOF_PINS = dict(sha="1bf9caac68444f3946ceaeb2fc227610fe9ff93f",
                  workflow="8257f8e076681a3051f640a9cd49549e029f66f4d365baa2e980389d9209ce1b",
                  tool="190a12846f938553b8d184d7d6d00a07c23032b7a65cac8bcc924397d45e9559")

BASE_TREE = "fc175dc33892c01ac622f86e62aa10f47e6db38e"
S_REF = "proof-584-technical-after396-v1"
S_TOOL = "proof584.py"
PROOF_MODES = ("verify-transition", "recheck-transition")
ALLOW = {"tools/verify-public-byte-parity.py": "14b2d9135a678c2c212f8873622527ad023240a7",
         "tools/test-verify-public-byte-parity.py": "a07b2dd657ae3c3dcbabb4f72408ae35b07ef23e"}
ANCHOR = (395, 49126790357, "0ca4a831b91f0c9e8a783eca80aa606a8d6e07b3")
PROOF_NAME = "Technical 584 comparison"
SOURCE_ZIP = "b7ddb187bcf2f89597ab50090740ef1e8b914f947d7f49256cb5b9a43f642d41"


# 395 remains the last successful anchor. A single, known failure has no proof authority.
FAILED_SLOT = 396
VERIFY_SLOT, RECHECK_SLOT, POST_SLOT = 397, 398, 399
FAILED_RUN = 49302386549
FAILED_JOB = 151697814387
FAILED_SHA = "6b37fd20b11cf639ec89b883f412b4196db90301"
# Both existing log readers decode UTF-8-SIG before this check. No line rewriting.
FAILED_LOG = "154ea00c3b1029719d1370c19bea3cacbce3d30d4951028f76ec038f03b5185f"


def closed396(api, listed):
    path = f"/actions/runs/{FAILED_RUN}"
    for r in (listed, api.get(path), api.get(path + "/attempts/1")):
        need(r["id"] == FAILED_RUN and r["run_number"] == FAILED_SLOT and r["run_attempt"] == 1
             and r["workflow_id"] == 436648932 and r["path"] == WORKFLOW
             and r["repository"]["id"] == r["head_repository"]["id"] == REPO_ID
             and r["head_branch"] == "proof-584-technical-bj7vln" and r["head_sha"] == FAILED_SHA
             and r["event"] == "workflow_dispatch" and r["actor"]["id"] == r["triggering_actor"]["id"] == OPERATOR
             and r["status"] == "completed" and r["conclusion"] == "failure", "396 failed run identity")
    j = exact_one(jobs(api, r), "396 job count")
    need(j["id"] == FAILED_JOB and j["name"] == PROOF_NAME and j["run_id"] == FAILED_RUN
         and j["run_attempt"] == 1 and j["head_sha"] == FAILED_SHA and j["runner_group_name"] == "GitHub Actions"
         and "ubuntu-24.04" in j["labels"] and j["status"] == "completed" and j["conclusion"] == "failure",
         "396 failed job identity")
    for name, outcome in (("Checkout proof", "success"), ("Checkout baseline", "success"),
                          ("Technical proof", "failure"), ("Upload proof", "skipped"), ("Bind proof", "skipped")):
        step = exact_one((s for s in j["steps"] if s["name"] == name), "396 step count")
        need(step["status"] == "completed" and step["conclusion"] == outcome, "396 step outcome")
    artifacts = api.get(path + "/artifacts?per_page=2")
    need(artifacts["total_count"] == 0 and artifacts["artifacts"] == [], "396 unexpected artifact")
    log = api.logs(FAILED_JOB)
    need(digest(log.encode("utf-8")) == FAILED_LOG
         and re.findall(r"(?m)^\S+ FAIL: (.*)$", log) == ["live assets/portraits/hero-67.png HTTP 503"]
         and "PROOF584_RESULT " not in log and "PROOF584_UPLOAD " not in log, "396 failure log")


def configured584():
    need(type(APPROVED_PR) is int and APPROVED_PR > 587 and
         type(OPERATOR) is int and OPERATOR > 0,
         "transition authority not configured")


def located584(value):
    need(type(value) is dict and set(value) == {"run", "attempt", "job", "artifact"}
         and all(type(i) is int and number(i) == i for i in value.values())
         and value["attempt"] == 1 and value["artifact"] != 16681715321, "transition locator identity")
    return value


def locator584(raw):
    need(0 < len(raw) <= 1024, "transition locator size")
    loc = parse(raw)
    need(set(loc) == {"kind", "candidate", "recheck"} and loc["kind"] == TRANSITION_584
         and compact(loc).encode() == raw, "transition locator")
    first, second = (located584(loc[k]) for k in ("candidate", "recheck"))
    need(all(first[k] != second[k] for k in ("run", "job", "artifact")), "transition locator reuse")
    return loc


def whole_tree584(api, tree):
    data = api.get(f"/git/trees/{sha(tree)}?recursive=1")
    need(data["sha"] == tree and data["truncated"] is False, "transition incomplete tree")
    result = {}
    for item in data["tree"]:
        p = path_name(item["path"])
        need(p not in result and (item["type"], item["mode"]) in
             (("blob", "100644"), ("tree", "040000")), "transition tree mode")
        result[p] = sha(item["sha"])
    return result


INACTIVE_HEAD = "10dba9fd09dded07a78326d8695fde52c8b5e161"
INACTIVE_TREE = "0697a184c97c94a5b58434b4c52a1fc7aff1421d"
INACTIVE_BLOBS = {
    "tools/verify-public-byte-parity.py": "d747a87b48fe816bc7ae9e5b3014d8fb1e8e0789",
    "tools/test-verify-public-byte-parity.py": "3a52a18084cd29bd86166a4349cf1c667ee13289",
}


H1 = "d235ead5524e1d7e98181e464aa26ab4f10ed541"
H1_TREE = "c19e8c1f35a834f4a894bb911694cfc6304fe74a"
H1_VERIFIER = "698dd9f78e23f08759bfd9aff4ab8edf04208e7b"


def scope584(api, trial_tree):
    old, draft, new = (whole_tree584(api, t) for t in (BASE_TREE, INACTIVE_TREE, trial_tree))
    need(set(old) == set(draft) and {p for p in old if old[p] != draft[p]} == set(ALLOW) | {"tools"}
         and {p: draft[p] for p in ALLOW} == INACTIVE_BLOBS, "transition inactive scope")
    # Only the tools directory itself may have a different subtree ID.
    h1 = whole_tree584(api, H1_TREE)
    need(set(h1) == set(draft) and h1["tools/verify-public-byte-parity.py"] == H1_VERIFIER
         and {p for p in draft if h1[p] != draft[p]} == {"tools", "tools/verify-public-byte-parity.py"},
         "transition H1 scope")
    need(set(old) == set(new) and {p for p in old if old[p] != new[p]} == set(ALLOW) | {"tools"},
         "transition path or build input")
    need(all(old[p] == blob for p, blob in ALLOW.items()) and
         old["tools/build.mjs"] == "302214e0bd4e14fbddaeadb397746935bbe6960b", "transition build pin")
    need(new["tools/test-verify-public-byte-parity.py"] == "ead7e34b406e74c1a99ce549453c74ef69d6e2c9",
         "transition activation delta")
    need({p for p in h1 if h1[p] != new[p]} == set(ALLOW) | {"tools"},
         "transition H2 delta")
    return {p: new[p] for p in ALLOW}


def trial584(api, pr):
    configured584()
    head = sha(pr["head"]["sha"])
    need(pr["number"] == APPROVED_PR and pr["base"]["sha"] == BASE_584 and pr["base"]["ref"] == "main"
         and pr["base"]["repo"]["id"] == pr["head"]["repo"]["id"] == REPO_ID
         and type(pr["user"]["id"]) is int and number(pr["user"]["id"]) > 0,
         "transition PR authority")
    tip = api.get("/git/commits/" + head)
    need(tip["sha"] == head and head not in (BASE_584, INACTIVE_HEAD, H1)
         and [p["sha"] for p in tip["parents"]] == [H1], "transition activation parent")
    h1 = api.get("/git/commits/" + H1)
    need(h1["sha"] == H1 and [p["sha"] for p in h1["parents"]] == [INACTIVE_HEAD]
         and h1["tree"]["sha"] == H1_TREE, "transition H1 parent/tree")
    draft = api.get("/git/commits/" + INACTIVE_HEAD)
    need(draft["sha"] == INACTIVE_HEAD and [p["sha"] for p in draft["parents"]] == [BASE_584]
         and draft["tree"]["sha"] == INACTIVE_TREE, "transition inactive parent/tree")
    tree = sha(tip["tree"]["sha"])
    blobs = scope584(api, tree)
    rules = api.get("/rules/branches/main")
    strict = exact_one((r for r in rules if r["type"] == "required_status_checks"), "transition main rules")
    need(strict["ruleset_id"] == 25198308 and strict["parameters"]["strict_required_status_checks_policy"] is True
         and dict(context="validate", integration_id=15368) in strict["parameters"]["required_status_checks"]
         and {"deletion", "non_fast_forward"} <= {r["type"] for r in rules}, "transition strict validate")
    ci, job = ci584(api, head, "pull_request")
    need(ci["head_branch"] == pr["head"]["ref"], "transition PR branch")
    if ci["pull_requests"]:
        link = exact_one(ci["pull_requests"], "transition PR link")
        need(link["number"] == APPROVED_PR and link["base"]["sha"] == BASE_584 and link["head"]["sha"] == head
             and link["base"]["repo"]["id"] == link["head"]["repo"]["id"] == REPO_ID, "transition PR origin")
    log = api.logs(job["id"])
    trial = checkout584(log)
    need(f"+{trial}:refs/remotes/pull/{APPROVED_PR}/merge" in log.partition("##[group]Run actions/setup-node@")[0],
         "transition tested PR")
    tested = api.get("/git/commits/" + trial)
    need(tested["sha"] == trial and [p["sha"] for p in tested["parents"]] == [BASE_584, head],
         "transition parents")
    need(tested["tree"]["sha"] == tree, "transition tested tree")
    return dict(repo=REPO_ID, pr=APPROVED_PR, base=BASE_584, head=head, trial=trial, tree=tree,
                h1=dict(sha=H1, parent=INACTIVE_HEAD, tree=H1_TREE, verifier=H1_VERIFIER),
                inactive=dict(sha=INACTIVE_HEAD, parent=BASE_584, tree=INACTIVE_TREE, blobs=INACTIVE_BLOBS),
                parents=[BASE_584, head], blobs=blobs, build_tree=BASE_TREE,
                ci=dict(run=ci["id"], attempt=ci["run_attempt"], job=job["id"], completed=job["completed_at"]))


def source_rows584(api, meta):
    need(meta["digest"] == "sha256:" + SOURCE_ZIP, "#584 original ZIP pin")
    raw = unzip(api.download("/actions/artifacts/16254169960/zip"), meta, "public-site-manifest.json")
    need(digest(raw) == SOURCE_584, "#584 original member")
    rows = table(raw, BASE_584)
    need(len(rows) == 78 and sum(size for size, _ in rows.values()) == 11007940, "#584 public inventory")
    return rows


def proof_run584(api, ident, mode, pins, running=False):
    r = api.get(f"/actions/runs/{number(ident)}")
    actor = OPERATOR
    need(r["id"] == ident and r["workflow_id"] == 436648932 and r["path"] == WORKFLOW
         and r["event"] == "workflow_dispatch" and r["head_branch"] == S_REF and r["head_sha"] == pins["sha"]
         and r["repository"]["id"] == r["head_repository"]["id"] == REPO_ID
         and r["actor"]["id"] == r["triggering_actor"]["id"] == actor
         and r["run_attempt"] == 1 and r["run_number"] == VERIFY_SLOT + PROOF_MODES.index(mode),
         "transition proof execution")
    j = exact_one(jobs(api, r), "transition proof job count")
    need(j["run_id"] == ident and j["head_sha"] == pins["sha"] and j["run_attempt"] == 1
         and j["name"] == PROOF_NAME and j["runner_group_name"] == "GitHub Actions"
         and "ubuntu-24.04" in j["labels"], "transition proof job")
    if running:
        need(j["status"] == r["status"] == "in_progress", "transition proof not running")
    else:
        for x in (r, j):
            finished(x, "transition proof success")
        for name in ("Checkout proof", "Checkout baseline", "Technical proof", "Upload proof", "Bind proof"):
            step = exact_one((s for s in j["steps"] if s["name"] == name), "transition proof step")
            finished(step, "transition proof step failure")
            need(step["started_at"] and step["completed_at"], "transition proof step time")
    return dict(run=ident, attempt=1, job=number(j["id"]), actor=actor), j


def proof_doc584(mode, origin, pins, state, rows, selected):
    return dict(kind=TRANSITION_584, mode=mode, origin=origin, verifier=pins,
                start=state, end=state, files=parse(candidate_bytes(BASE_584, rows))["files"],
                http200=78, differences=0, selected=selected)


def read_proof584(api, loc, mode, pins, state, rows, selected, deadline=None):
    located584(loc)
    origin, j = proof_run584(api, loc["run"], mode, pins)
    need(origin["job"] == loc["job"], "transition selected job")
    listing = api.get(f"/actions/runs/{loc['run']}/artifacts?per_page=2")
    need(listing["total_count"] == 1 and [a["id"] for a in listing["artifacts"]] == [loc["artifact"]],
         "transition selected artifact")
    path = f"/actions/artifacts/{loc['artifact']}"
    a = api.get(path)
    w = a["workflow_run"]
    need(a["id"] == loc["artifact"] and a["name"] == mode and a["expired"] is False
         and 0 < a["size_in_bytes"] <= 65536 and w["id"] == loc["run"] and w["head_sha"] == pins["sha"]
         and w["repository_id"] == w["head_repository_id"] == REPO_ID and w["head_branch"] == S_REF,
         "transition proof artifact provenance")
    margin584(a)
    log = api.logs(j["id"])
    checkout = dict(**pins, baseline=BASE_584, mode=mode, **origin)
    need(re.findall(r"(?m)^\S+ PROOF584_CHECKOUT ([^\r\n]*)\r?$", log) == [compact(checkout)],
         "transition proof checkout")
    need(re.findall(r"(?m)^\S+ Artifact " + re.escape(mode) + r" successfully finalized\. Artifact ID (\d+)\r?$", log) == [str(a["id"])] and
         re.findall(r"(?m)^\S+ PROOF584_UPLOAD (\d+) ([a-f0-9]{64})\r?$", log) ==
         [(str(a["id"]), a["digest"].removeprefix("sha256:"))], "transition upload binding")
    raw = unzip(api.download(path + "/zip"), dict(size=a["size_in_bytes"], digest=a["digest"]), "proof.json")
    expected = proof_doc584(mode, origin, pins, state, rows, selected)
    need(raw == compact(expected).encode(), "transition technical proof bytes")
    need(re.findall(r"(?m)^\S+ PROOF584_RESULT ([a-f0-9]{64})\r?$", log) == [digest(raw)],
         "transition proof log digest")
    need(datetime.fromisoformat(state["trial"]["ci"]["completed"]) <= datetime.fromisoformat(j["started_at"])
         and (deadline is None or datetime.fromisoformat(j["completed_at"]) <= deadline),
         "transition proof time")
    return dict(**loc, started=j["started_at"], zip_sha256=a["digest"], json_sha256=digest(raw), expires_at=a["expires_at"],
                completed=j["completed_at"])


def state_doc584(trial, meta):
    return dict(trial=trial, source=meta, source_sha256=SOURCE_584, post=POST_584,
                deployment=8401582450, status=24325366987, pages=48243396364, attempt=1,
                build=148095772783, deploy=148096171372)


def merged584(api, spec, raw):
    loc = locator584(raw)
    pr = api.get(f"/pulls/{spec['pr']}")
    obj = api.get("/commits/" + spec["M"])
    info = obj["commit"]
    need(obj["sha"] == spec["M"] and pr["merged_by"]["id"] == obj["author"]["id"] == RECORDER
         and obj["committer"]["id"] == 19864447 and info["verification"]["verified"] is True
         and info["verification"]["reason"] == "valid", "transition owner merge")
    prefix = "Pages-584-Locator: "
    lines = [s for s in info["message"].splitlines() if s.strip().startswith("Pages-584-Locator:")]
    need(lines == [prefix + raw.decode()], "merge locator")
    trial = trial584(api, pr)
    need(trial["head"] == spec["H"] and [p["sha"] for p in obj["parents"]] == trial["parents"]
         and info["tree"]["sha"] == trial["tree"], "transition merged tree")
    return dict(locator=loc, trial=trial, merged_at=pr["merged_at"], verifier=PROOF_PINS)


def checked584(api, doc, meta):
    rows = source_rows584(api, meta)
    state = state_doc584(doc["trial"], meta)
    loc = doc["locator"]
    deadline = datetime.fromisoformat(doc["merged_at"])
    first = read_proof584(api, loc["candidate"], PROOF_MODES[0], PROOF_PINS, state, rows, None, deadline)
    recheck = read_proof584(api, loc["recheck"], PROOF_MODES[1], PROOF_PINS, state, rows, first, deadline)
    need(datetime.fromisoformat(first["completed"]) <= datetime.fromisoformat(recheck["started"]),
         "transition recheck order")
    return dict(candidate=first, recheck=recheck, inventory=document_digest(rows))


def sequence584(runs, loc, post, revision):
    # A frozen slot for each of the three operations. Never infer the first
    # unused slot from a filtered listing or renumber after a deletion.
    n, ident, rev = ANCHOR
    expected = {n: (ident, rev), VERIFY_SLOT: (loc["candidate"]["run"], PROOF_PINS["sha"]),
                RECHECK_SLOT: (loc["recheck"]["run"], PROOF_PINS["sha"]), POST_SLOT: (post, revision)}
    by_number = {r["run_number"]: r for r in runs}
    need(len(by_number) == len(runs) and len({r["id"] for r in runs}) == len(runs)
         and set(by_number) == set(range(n, n + len(runs))) and len(runs) >= POST_SLOT - n + 1,
         "transition history gap")
    failed = by_number[FAILED_SLOT]
    need(failed["id"] == FAILED_RUN and failed["head_sha"] == FAILED_SHA and failed["run_attempt"] == 1
         and failed["status"] == "completed" and failed["conclusion"] == "failure", "396 history")
    for seq, (i, h) in expected.items():
        r = by_number[seq]
        need(r["id"] == i and r["head_sha"] == h and r["workflow_id"] == 436648932
             and r["event"] == "workflow_dispatch" and r["path"] == WORKFLOW, "transition sequence identity")
        if seq != POST_SLOT:
            need(r["run_attempt"] == 1 and r["status"] == "completed" and r["conclusion"] == "success",
                 "transition origin attempt")
    return by_number


def continuity584(api, state, history, ident, revision):
    listing = api.get("/actions/workflows/436648932/runs?per_page=100")
    runs = listing["workflow_runs"]
    need(len(runs) == min(listing["total_count"], 100), "incomplete transition window")
    recent = [r for r in runs if r["run_number"] >= ANCHOR[0]]
    entries = sequence584(recent, state["checkpoint"]["locator"], ident, revision)
    closed396(api, entries[FAILED_SLOT])
    same = [r for r in recent if r["head_sha"] == revision]
    need(sorted(map(run_key584, same)) == sorted(map(run_key584, history)), "transition history disagreement")
    for seq, item in entries.items():
        if seq > POST_SLOT:
            need(item["head_sha"] == revision and item["run_attempt"] == 1, "unresolved later attempt")


def run_key584(item):
    return tuple(item[k] for k in ("id", "run_number", "run_attempt", "head_sha", "status", "conclusion"))


def runs584(api, workflow, query):
    # Reject a partial page, duplicate IDs, or a history too long to reconcile.
    data = api.get(f"/actions/workflows/{workflow}/runs?{query}&per_page=100")
    runs = data["workflow_runs"]
    need(0 < len(runs) == data["total_count"] == len({r["id"] for r in runs}) <= 100,
         "incomplete transition history")
    return runs


def ci584(api, revision, event):
    # Conservative for this single change: multiple runs, even successes, need review.
    runs = runs584(api, "ci.yml", f"head_sha={revision}&event={event}")
    selected = exact_one(runs, "ambiguous transition CI")
    run = api.get(f"/actions/runs/{number(selected['id'])}")
    keys = ("id", "run_attempt", "workflow_id", "head_sha", "head_branch", "event", "path", "status", "conclusion")
    need(all(selected[k] == run[k] for k in keys) and run["workflow_id"] == 370684184
         and run["path"] == ".github/workflows/ci.yml" and run["event"] == event
         and run["head_sha"] == revision and run["repository"]["id"] == run["head_repository"]["id"] == REPO_ID,
         "transition CI selection")
    job = validate584(api, run, "transition validate")
    for name in ("Build static site", "Test public artifact allowlist and publication gates"):
        step = exact_one((s for s in job["steps"] if s["name"] == name), "transition build step")
        finished(step, "transition build result")
        need(step["started_at"] and step["completed_at"], "transition build times")
    return run, job


def actor584(run, spec, ident, attempt):
    run_identity(run, WORKFLOW, spec["M"], {"workflow_dispatch"})
    need(run["id"] == ident and run["run_attempt"] == attempt and attempt in (1, 2)
         and run["actor"]["id"] == run["triggering_actor"]["id"] == RECORDER
         and run["workflow_id"] == 436648932, "transition dispatch")


def job584(api, run):
    job = exact_one(jobs(api, run), "transition job count")
    need(job["name"] == JOB and job["head_sha"] == run["head_sha"] and job["run_id"] == run["id"]
         and job["run_attempt"] == run["run_attempt"], "transition job attribution")
    return job


def intent584(spec, raw, state, run, job):
    return dict(**spec, run=run["id"], attempt=run["run_attempt"], job=job["id"], actor=RECORDER,
                workflow=436648932, proof=POST_584, input_sha256=digest(raw), state_sha256=document_digest(state))


def failed584(api, spec, ident, raw, state):
    old = api.get(f"/actions/runs/{number(ident)}/attempts/1")
    actor584(old, spec, ident, 1)
    need(old["run_number"] == POST_SLOT, "transition failed attempt number")
    job = job584(api, old)
    step = exact_one((s for s in job["steps"] if s["name"] == STEP), "transition failed step")
    need(all(x["status"] == "completed" and x["conclusion"] == "failure" for x in (old, job, step)),
         "transition unresolved first attempt")
    log = api.logs(job["id"])
    marker = re.findall(r"(?m)^\S+ Transition retry eligible (\{[^\r\n]*\})\r?$", log)
    intent = intent584(spec, raw, state, old, job)
    need(RECEIPT not in log and marker == [compact(intent)], "transition first failure evidence")
    return dict(attempt=1, job=job["id"], intent_sha256=document_digest(intent))


def failed_pre584(api, item, state):
    """Classify a later failure only. It grants neither a receipt nor a retry."""
    revision = state["active"]["sha"]
    ident = number(item["id"])
    path = f"/actions/runs/{ident}"
    for run in (item, api.get(path), api.get(path + "/attempts/1")):
        actor584(run, dict(M=revision), ident, 1)
        need(run_key584(run) == run_key584(item) and run["run_number"] > POST_SLOT
             and run["status"] == "completed" and run["conclusion"] == "failure", "failed PRE run")
    job = job584(api, item)
    step = exact_one((s for s in job["steps"] if s["name"] == STEP), "failed PRE step")
    need(job["runner_group_name"] == "GitHub Actions"
         and all(x["status"] == "completed" and x["conclusion"] == "failure"
                 and x["started_at"] and x["completed_at"] for x in (job, step)), "failed PRE result")
    log = api.logs(number(job["id"]))
    need(RECEIPT not in log and "Transition retry eligible " not in log
         and log.count("Comparison request ") == log.count("Starting evidence ") == 1,
         "ambiguous failed PRE log")
    markers = re.findall(r"(?m)^\S+ (Comparison request|Starting evidence) (\{[^\r\n]*\})\r?$", log)
    need([k for k, _ in markers] == ["Comparison request", "Starting evidence"], "failed PRE markers")
    request = parse(markers[0][1])
    pr, head = number(request["pr"]), sha(request["H"])
    expected = dict(phase="premerge", pr=pr, B=revision, H=head, M="", W=revision, run=ident, attempt=1)
    need(pr != APPROVED_PR and head != revision and markers[0][1] == compact(expected), "failed PRE request")
    # This second marker follows the ordinary PRE candidate, prior and snapshot checks.
    refs = dict(repo=REPO_ID, pr=pr, base=revision, head=head, main=revision, merged=False)
    start = dict(refs=refs, baseline=state["active"], active=state["active"], core=state["core"])
    need(markers[1][1] == compact(start), "failed PRE starting evidence")


def dispatch584(api, spec, ident, raw, state, mode, consumer=None):
    # Reconciliation is read-only. Only the first
    # visible workflow run on M can issue. A retry MUST reuse that run ID.
    run = api.get(f"/actions/runs/{number(ident)}")
    actor584(run, spec, ident, run["run_attempt"])
    history = runs584(api, "public-byte-parity.yml", f"head_sha={spec['M']}")
    item = exact_one((r for r in history if r["id"] == ident), "transition run missing")
    need(run_key584(item) == run_key584(run),
         "transition superseded run")
    for other in history:
        if other["id"] == ident:
            continue
        need(mode == "read" and other["run_number"] > run["run_number"], "ambiguous transition dispatch")
        if other["id"] == consumer:
            continue
        # Later regular PREs must not invalidate the earlier transition.
        need(other["status"] == "completed", "unresolved later comparison")
        if other["conclusion"] == "failure":
            failed_pre584(api, other, state)
        else:
            need(other["conclusion"] == "success", "unclassified later comparison")
            later, _ = pass_record(api, other["id"], "premerge", spec["M"])
            need(later["B"] == spec["M"], "conflicting transition result")
    continuity584(api, state, history, ident, spec["M"])
    job = job584(api, run)
    prior = None
    if mode == "read":
        finished(run, "transition POST completion")
        finished(job, "transition POST job")
    elif mode == "issue":
        need(run["status"] == job["status"] == "in_progress"
             and run["run_attempt"] == number(os.environ["GITHUB_RUN_ATTEMPT"]), "transition issuing job")
    else:
        need(mode == "retry" and run["run_attempt"] == 1 and run["status"] == "completed"
             and run["conclusion"] == "failure", "transition retry exhausted or unresolved")
    if run["run_attempt"] == 2 or mode == "retry":
        prior = failed584(api, spec, ident, raw, state)
        need((job["id"] == prior["job"]) == (mode == "retry"), "transition retry job identity")
    return dict(intent=intent584(spec, raw, state, run, job), previous=prior)


def state584(api, spec, raw):
    merged = spec["M"]
    current = refs(api, spec)
    doc = merged584(api, spec, raw)
    meta = source584(api)
    accepted = checked584(api, doc, meta)
    active = deployment(api, merged)
    margin584(active["archive"])
    margin584(active["manifest"])
    need(checkout584(api.logs(active["build"])) == merged, "transition Pages checkout")
    push, job = ci584(api, merged, "push")
    need(push["head_branch"] == "main" and checkout584(api.logs(job["id"])) == merged,
         "transition current push")
    core = dict(run=push["id"], attempt=push["run_attempt"], validate=job["id"])
    return dict(refs=current, baseline=dict(sha=BASE_584, manifest=meta, post=POST_584),
                active=active, core=core, checkpoint=doc, accepted=accepted)


def transition584(api, spec, data, run, raw):
    need(spec["phase"] == "postdeploy" and spec["B"] == BASE_584 and spec["M"] != BASE_584
         and data.get("proof_run") == str(POST_584["run"]) and 0 < len(raw) <= 2048, "transition dispatch")
    actor584(run, spec, number(os.environ["GITHUB_RUN_ID"]), number(os.environ["GITHUB_RUN_ATTEMPT"]))
    start = state584(api, spec, raw)
    binding = dispatch584(api, spec, run["id"], raw, start, "issue")
    print("Starting evidence " + compact(start), flush=True)
    rows = source_rows584(api, start["baseline"]["manifest"])
    need(document_digest(rows) == start["accepted"]["inventory"], "transition candidate inventory")

    files = package(api, start["active"])
    need(fingerprint(files) == rows, "transition M archive vs #584")

    def live(item):
        try:
            live_file(item)
        except Failure as exc:
            if str(exc) not in {f"live {item[0]} HTTP {status}" for status in (502, 503, 504)}:
                raise
            return False
        return True

    with ThreadPoolExecutor(max_workers=8) as pool:
        matched = list(pool.map(live, files.items()))
    end = state584(api, spec, raw)
    same_state(start, end)
    need(binding == dispatch584(api, spec, run["id"], raw, end, "issue"), "transition dispatch changed")
    for meta in (end["baseline"]["manifest"], end["active"]["archive"], end["active"]["manifest"]):
        margin584(meta)
    for meta in end["accepted"]["candidate"], end["accepted"]["recheck"]:
        margin584(meta)
    if not all(matched):
        if run["run_attempt"] == 1:
            print("Transition retry eligible " + compact(binding["intent"]), flush=True)
        raise Failure("transition transient live HTTP")
    return end, dict(kind=TRANSITION_584, checkpoint_sha256=digest(raw), source=POST_584,
                     binding=binding, accepted=end["accepted"]), len(files)


def read584(api, post, job, consumer=None, supplied=None):
    # Recheck the protected result, not the historical source artifact.
    spec = {k: post[k] for k in ("phase", "pr", "B", "H", "M", "W")}
    end, prior = post["end"], post["prior"]
    raw = compact(end["checkpoint"]["locator"]).encode()
    need(spec["phase"] == "postdeploy" and spec["B"] == BASE_584 and spec["M"] == spec["W"]
         and prior["kind"] == TRANSITION_584 and prior["source"] == POST_584 and prior["accepted"] == end["accepted"]
         and post["files"] == post["http200"] == 78 and prior["checkpoint_sha256"] == digest(raw)
         and (supplied is None or raw == supplied), "transition POST input")
    need(refs(api, spec) == end["refs"] and merged584(api, spec, raw) == end["checkpoint"],
         "transition merge changed")
    for key in ("candidate", "recheck"):
        link = end["checkpoint"]["locator"][key]
        need(all(end["accepted"][key][k] == n for k, n in link.items()), "transition checked lineage")
    binding = dispatch584(api, spec, post["run"], raw, end, "read", consumer)
    need(binding == prior["binding"] and binding["intent"]["attempt"] == post["attempt"]
         and binding["intent"]["job"] == job, "transition POST binding")
    pin = end["active"]
    need(pin["sha"] == spec["M"] and deployment(api, spec["M"]) == pin
         and verify_core(api, spec["M"]) == end["core"], "transition active pin changed")
    for key in ("archive", "manifest"):
        margin584(pin[key])
    return dict(run=post["run"], attempt=post["attempt"], job=job,
                kind=TRANSITION_584, receipt_sha256=document_digest(post))


def transition_pin584(api, spec, proof, consumer):
    post, job = pass_record(api, proof, "postdeploy", spec["B"])
    need(post["run"] == number(proof) and post["M"] == spec["B"], "transition proof run")
    return post["end"]["active"], read584(api, post, job, consumer)


def fresh584(api, spec, prior, consumer):
    pin, binding = transition_pin584(api, spec, prior["run"], consumer)
    need(prior == binding, "transition prior receipt changed")
    state = snapshot(api, spec, pin)
    need(state["active"] == state["baseline"] == pin, "transition PRE deployment changed")
    return state


def reconcile584(args):
    class Reader(CloudGitHub):
        def download(self, path):
            need(re.fullmatch(r"/actions/artifacts/[1-9][0-9]*/zip", path), "transition download route")
            return subprocess.check_output(["gh", "api", "repos/" + REPO + path],
                                           stderr=subprocess.DEVNULL, timeout=60)

    api = Reader(args.job_logs)
    spec = inputs(vars(args))
    raw = args.candidate.read_bytes()
    ident = number(args.run)
    run = api.get(f"/actions/runs/{ident}")
    if run["conclusion"] == "success":
        accept(args)
        return
    configured584()
    need(spec["M"] != BASE_584 and spec["pr"] == APPROVED_PR and 0 < len(raw) <= 1024, "transition retry input")
    state = state584(api, spec, raw)
    bound = dispatch584(api, spec, ident, raw, state, "retry")
    same_state(state, state584(api, spec, raw))
    need(bound == dispatch584(api, spec, ident, raw, state, "retry"), "transition retry evidence changed")
    print("Eligible only for attempt 2 of the same run " + compact(bound))


def compare():
    env = os.environ
    event = parse(Path(env["GITHUB_EVENT_PATH"]).read_bytes())
    data = event["inputs"]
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
    if raw and TRANSITION_584.encode() in raw:
        need(not pre and spec["B"] == BASE_584 and spec["pr"] == APPROVED_PR, "transition route")
    if not pre and raw and spec["B"] == BASE_584:
        configured584()
        need(spec["pr"] == APPROVED_PR, "transition PR")
        locator584(raw)
        end, prior, count = transition584(api, spec, data, run, raw)
    elif not pre and raw and spec["pr"] == 417 and spec["B"] == MERGE_416:
        end, prior, count, recovery = recovery_run(api, spec, data, run, raw)
    else:
        need(not data.get("merged") if pre else not raw, "unexpected phase input")
        candidate = table(raw, spec["H"]) if pre else None
        pin, prior = prior_pin(api, spec, data.get("proof_run"), run["id"])
        transition = pre and (prior or {}).get("kind") == TRANSITION_584
        start = snapshot(api, spec, pin)
        if transition:
            need(start["active"] == start["baseline"] == pin, "transition PRE deployment changed")
        print("Starting evidence " + compact(start), flush=True)
        count = compare_packages(api, start, candidate)
        end = fresh584(api, spec, prior, run["id"]) if transition else snapshot(api, spec, pin)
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
            path = self.log_dir / f"{number(job)}.log"
            if number(job) == FAILED_JOB:
                return path.read_bytes().decode("utf-8-sig")
            return path.read_text(encoding="utf-8-sig")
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
        prior = record["prior"] or {}
        if prior.get("kind") == TRANSITION_584:
            for _ in range(2):
                same_state(end, fresh584(api, spec, prior, record["run"]))
        else:
            same_state(end, snapshot(api, spec, end["baseline"]))
    elif spec["B"] == BASE_584 and (record.get("prior") or {}).get("kind") == TRANSITION_584:
        need(args.candidate and number(args.run) == record["run"], "transition exact handoff")
        raw = args.candidate.read_bytes()
        for _ in range(2):
            read584(api, record, job_id, supplied=raw)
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
    t = commands.add_parser("reconcile-584", help="read the official result or check same-run retry eligibility")
    t.set_defaults(phase="postdeploy", base=BASE_584)
    for name in ("pr", "head", "merged", "run"):
        t.add_argument("--" + name, required=True)
    t.add_argument("--candidate", required=True, type=Path, help="exact original checkpoint bytes")
    t.add_argument("--job-logs", type=Path)
    args = cli.parse_args()
    if args.cmd == "test-recovery":
        test_recovery()
    elif args.cmd == "candidate":
        candidate_input(args)
    elif args.cmd == "recovery-result":
        recovery_result(args)
    elif args.cmd == "reconcile-584":
        reconcile584(args)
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
