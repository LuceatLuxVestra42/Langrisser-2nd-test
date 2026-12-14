"""Read-only public byte comparison. Use --help for Cloud and Actions entry points."""

import argparse
import hashlib
import io
import json
import os
import re
import signal
import time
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


BASE_584 = "f74acb12ae78b00c374ac0d6d102e6c2b782c300"
POST_584 = dict(run=48243698521, attempt=1, job=148096809687)
POST_584_SHA256 = "6a9dbef9c7d15c3bf1ae06fcfb16a2b0d0a5e4b5101d491d8b0408400fb14680"
SOURCE_584 = "781a93b8b6ca4f073a97a12274252f61fd6835676a83a627d1a2f92fcfc1c8da"
TRANSITION_584 = "pages-584-technical-v1"




# One-time machine evidence only. No human approval is inferred from dispatch.
APPROVED_PR, OPERATOR = 588, 306511590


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


def compare_live584(rows, files):
    # One additional GET at most across the entire inventory. Only the pinned
    # image paths can be deferred. No work is retried for a network exception.
    def fetch(path, first):
        size, expected = rows[path]
        with http(SITE + quote(path_name(path), safe="/"),
                  {"Accept-Encoding": "identity", "Cache-Control": "no-cache"}) as response:
            if first and response.status == 503 and path.startswith("assets/") and path.endswith((".png", ".webp")):
                return path
            need(response.status == 200, f"live {path} HTTP {response.status}")
            data = response.read(size + 1)
        need(len(data) == size and digest(data) == expected and
             (files is None or data == files[path]), "live bytes " + path)

    with ThreadPoolExecutor(max_workers=6) as pool:
        deferred = [p for p in pool.map(lambda path: fetch(path, True), rows) if p]
    if not deferred:
        return
    path = exact_one(deferred, "multiple live image 503 responses")

    # Only the Linux proof job, on its main thread after all workers joined.
    # A socket idle timeout alone cannot bound DNS + waiting + a slow body.
    def expired(*_):
        raise Failure("image 503 retry deadline")

    print("PROOF584_IMAGE_503 " + path, flush=True)
    need(signal.getitimer(signal.ITIMER_REAL) == (0, 0), "existing proof timer")
    previous = signal.signal(signal.SIGALRM, expired)
    deadline = time.monotonic() + 6
    try:
        signal.setitimer(signal.ITIMER_REAL, 6)
        time.sleep(1)
        need(time.monotonic() < deadline, "image 503 retry deadline")
        fetch(path, False)
        need(time.monotonic() < deadline, "image 503 retry deadline")
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        signal.signal(signal.SIGALRM, previous)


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


def same_state(start, end):
    need(start == end, "PR/Main, deployment, CI, Pages attempt or artifacts changed")


def document_digest(obj):
    return digest(compact(obj).encode("utf-8"))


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


def candidate_bytes(head, actual):
    return compact(dict(schemaVersion=1, sourceSha=head, files=[
        dict(path=p, bytes=size, sha256=h) for p, (size, h) in sorted(actual.items())
    ])).encode()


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


def git584(root, *args):
    return subprocess.run(["git", "-C", root, *args], check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, text=True).stdout.strip()


def clean584(root, rev):
    need(git584(root, "rev-parse", "HEAD") == rev and not git584(root, "status", "--porcelain", "--ignored"),
         "transition clean checkout")


def build584(root, rows):
    from tempfile import TemporaryDirectory
    clean584(root, BASE_584)
    need(git584(root, "rev-parse", "HEAD^{tree}") == BASE_TREE, "transition build tree")
    with TemporaryDirectory() as temp:
        out = Path(temp) / "site"
        for flag in ("--output-dir", "--verify-dir"):
            manifest = Path(temp) / (flag + ".json")
            subprocess.run(["node", "tools/build.mjs", flag, out, "--manifest", manifest], cwd=root,
                           env=dict(PATH=os.environ["PATH"], HOME=temp, GITHUB_SHA=BASE_584),
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=480)
            need(table(manifest.read_bytes(), BASE_584) == rows, "transition B build manifest")
        files = {}
        need(out.is_dir() and not out.is_symlink(), "transition build directory")
        for path in out.rglob("*"):
            need(not path.is_symlink() and (path.is_file() or path.is_dir()), "transition build file")
            if path.is_file():
                files[path_name(path.relative_to(out).as_posix())] = path.read_bytes()
        need(fingerprint(files) == rows, "transition B output")
    clean584(root, BASE_584)
    return files


def baseline584(api, pins):
    need(api.get("/git/ref/heads/" + S_REF)["object"]["sha"] == pins["sha"], "transition proof ref")
    pr = api.get(f"/pulls/{APPROVED_PR}")
    refs(api, dict(phase="premerge", pr=APPROVED_PR, B=BASE_584, H=pr["head"]["sha"], W=BASE_584))
    trial = trial584(api, pr)
    need(pr["merge_commit_sha"] == trial["trial"] and
         api.get(f"/git/ref/pull/{APPROVED_PR}/merge")["object"]["sha"] == trial["trial"],
         "transition current trial")
    meta = source584(api)
    dep = exact_one(api.get("/deployments?environment=github-pages&per_page=1"), "transition deployment")
    st = exact_one(api.get("/deployments/8401582450/statuses?per_page=1"), "transition status")
    need(dep["id"] == 8401582450 and dep["sha"] == BASE_584 and dep["ref"] == "main"
         and dep["performed_via_github_app"]["id"] == 15368 and st["id"] == 24325366987
         and st["environment_url"] == SITE and st["state"] == "success"
         and st["log_url"] == WEB + "/actions/runs/48243396364/job/148096171372", "transition active B")
    return state_doc584(trial, meta)


def proof_window584(api, pins, slot, current=None):
    """The workflow counter selects the task. The caller never selects an artifact."""
    listing = api.get("/actions/workflows/436648932/runs?per_page=100")
    recent = listing["workflow_runs"]
    need(len(recent) == min(100, listing["total_count"]), "incomplete proof window")
    n, anchor, rev = ANCHOR
    window = [r for r in recent if r["run_number"] >= n]
    need(sorted(r["run_number"] for r in window) == list(range(n, slot + 1))
         and len({r["id"] for r in window}) == len(window), "proof sequence gap or competition")
    loc = {}
    for r in sorted(window, key=lambda x: x["run_number"]):
        seq = r["run_number"]
        need(r["workflow_id"] == 436648932 and r["path"] == WORKFLOW and r["event"] == "workflow_dispatch"
             and r["run_attempt"] == 1, "proof window identity")
        if seq == FAILED_SLOT:
            closed396(api, r)
            continue
        if seq == n:
            need(r["id"] == anchor and r["head_sha"] == rev, "proof history anchor")
            finished(r, "proof anchor state")
            continue
        need(r["head_sha"] == pins["sha"] and r["head_branch"] == S_REF, "proof history revision")
        if current is not None and seq == slot:
            need(r["id"] == current and r["status"] == "in_progress", "proof current execution")
            continue
        finished(r, "proof history unresolved")
        mode = PROOF_MODES[seq - VERIFY_SLOT]
        origin, _ = proof_run584(api, r["id"], mode, pins)
        artifacts = api.get(f"/actions/runs/{r['id']}/artifacts?per_page=2")
        need(artifacts["total_count"] == len(artifacts["artifacts"]) == 1, "proof artifact count")
        loc[mode] = located584(dict(run=origin["run"], attempt=1, job=origin["job"],
                                    artifact=artifacts["artifacts"][0]["id"]))
    return loc


def observe584(api, pins, mode, run):
    origin, job = proof_run584(api, run, mode, pins, True)
    prior = proof_window584(api, pins, VERIFY_SLOT + PROOF_MODES.index(mode), run)
    return origin, job["started_at"], baseline584(api, pins), prior.get(PROOF_MODES[0])


def issue584():
    configured584()
    e = os.environ
    event = parse(Path(e["GITHUB_EVENT_PATH"]).read_bytes())
    inputs = event["inputs"]
    offset = number(e["GITHUB_RUN_NUMBER"]) - VERIFY_SLOT
    need(offset in (0, 1), "transition proof slot")
    mode = PROOF_MODES[offset]
    head = sha(e["GITHUB_SHA"])
    need(mode in PROOF_MODES and e["PROOF_HOST"] == "github-hosted" and e["GITHUB_RUN_ATTEMPT"] == "1"
         and e["GITHUB_REPOSITORY"] == REPO and e["GITHUB_REPOSITORY_ID"] == str(REPO_ID)
         and e["GITHUB_EVENT_NAME"] == "workflow_dispatch" and e["GITHUB_REF"] == "refs/heads/" + S_REF
         and e["GITHUB_WORKFLOW_REF"] == f"{REPO}/{WORKFLOW}@refs/heads/{S_REF}"
         and e["GITHUB_WORKFLOW_SHA"] == head and inputs == {"pr": str(APPROVED_PR)}
         and event["ref"] in (S_REF, "refs/heads/" + S_REF),
         "transition proof inputs")
    root = Path(__file__).resolve().parent
    clean584(root, head)
    pins = dict(sha=head, workflow=digest((root / WORKFLOW).read_bytes()), tool=digest((root / S_TOOL).read_bytes()))
    api, run = GitHub(), number(e["GITHUB_RUN_ID"])
    origin, started, state, loc = observe584(api, pins, mode, run)
    need(bool(loc) == (offset == 1), "transition proof predecessor")
    baseline = root.parent / "baseline"
    clean584(baseline, BASE_584)
    need(git584(baseline, "rev-parse", "HEAD^{tree}") == BASE_TREE, "transition build tree")
    print("PROOF584_CHECKOUT " + compact(dict(**pins, baseline=BASE_584, mode=mode, **origin)), flush=True)
    rows = source_rows584(api, state["source"])
    selected = None
    if loc:
        selected = read_proof584(api, loc, PROOF_MODES[0], pins, state, rows, None, datetime.fromisoformat(started))
    files = build584(baseline, rows) if not loc else None

    compare_live584(rows, files)
    same_state((origin, started, state, loc), observe584(api, pins, mode, run))
    clean584(baseline, BASE_584)
    margin584(state["source"])
    if selected:
        margin584(selected)
    clean584(root, head)
    result = compact(proof_doc584(mode, origin, pins, state, rows, selected)).encode()
    with open("proof.json", "xb") as f:
        f.write(result)
    with open(e["GITHUB_OUTPUT"], "a") as f:
        print("mode=" + mode, file=f)
    print("PROOF584_RESULT " + digest(result))


if __name__ == "__main__":
    try:
        issue584()
    except Failure as error:
        sys.exit(f"FAIL: {error}")
    except Exception:
        sys.exit("FAIL: transition proof unavailable")
