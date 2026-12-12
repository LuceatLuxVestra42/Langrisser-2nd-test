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


def artifact(api, ident, name, run, branch="main"):
    data = api.get(f"/actions/artifacts/{number(ident)}")
    source = data["workflow_run"]
    need(data["id"] == ident and data["name"] == name and data["expired"] is False
         and datetime.fromisoformat(data["expires_at"].replace("Z", "+00:00")) > datetime.now(timezone.utc)
         and source["id"] == run["id"] and source["head_sha"] == run["head_sha"]
         and source["head_branch"] == branch and source["repository_id"] == source["head_repository_id"] == REPO_ID,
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


# Recovery of the #584 baseline is distinct from both normal receipts and #417.
BASE_584 = "f74acb12ae78b00c374ac0d6d102e6c2b782c300"
DATA_HEAD_585 = "b4f68e08000d03e14b1165f323fc20038882e319"
DATA_TREE_585 = "8bc8bc4bcbe80aa357ee8cad2c7013d6642329d9"
POST_584 = dict(run=48243698521, attempt=1, job=148096809687)
PRE_584 = dict(run=48240822214, attempt=1, job=148087162766)
MANIFEST_584 = dict(id=16254169960, name="pages-source-manifest-" + BASE_584,
                    size=4243, digest="sha256:b7ddb187bcf2f89597ab50090740ef1e8b914f947d7f49256cb5b9a43f642d41",
                    expired=False, expires_at="2026-12-23T06:24:34Z", run=48243396364)
MEMBER_584 = "781a93b8b6ca4f073a97a12274252f61fd6835676a83a627d1a2f92fcfc1c8da"
BASELINE_TYPE = "expired-pages-baseline/v1"
BASELINE_LINE = "EXPIRED_PAGES_BASELINE_PASS "
INFRA_PATHS = {".github/workflows/ci.yml", "tools/verify-public-byte-parity.py",
               "tools/test-expired-pages-baseline.py"}


def require_hour(expiries, now):
    need(expiries and all((datetime.fromisoformat(value) - now).total_seconds() >= 3600
                          for value in expiries), "recovery evidence has less than 60 minutes")


def original_manifest(api, now):
    """Read only the authenticated original manifest. Never substitute an archive."""
    post, job = pass_record(api, POST_584["run"], "postdeploy", BASE_584)
    start = exact_one((parse(line.split(" Starting evidence ", 1)[1])
                       for line in api.logs(job).splitlines() if " Starting evidence {" in line),
                      "original POST starting evidence")
    active = post["end"]["active"]
    need(job == POST_584["job"] and post["attempt"] == 1 and post["pr"] == 584
         and post["W"] == post["M"] == active["sha"] == BASE_584 and post["end"] == start
         and post["prior"] == PRE_584 and (post["files"], post["http200"], post["differences"]) == (78, 78, 0),
         "original POST receipt")
    pre, pre_job = pass_record(api, PRE_584["run"], "premerge", post["B"])
    need(pre_job == PRE_584["job"] and pre["attempt"] == 1 and pre["pr"] == 584
         and pre["H"] == post["H"] and pre["B"] == post["B"], "original PRE linkage")
    need([active[k] for k in ("pages", "attempt", "build", "deploy", "deployment", "status")] ==
         [48243396364, 1, 148095772783, 148096171372, 8401582450, 24325366987]
         and active["manifest"] == MANIFEST_584, "original POST Pages or manifest pin")
    run = api.get(f"/actions/runs/{MANIFEST_584['run']}")
    run_identity(run, ".github/workflows/pages.yml", BASE_584, {"workflow_run"})
    finished(run, "original Pages result")
    need(run["run_attempt"] == 1 and artifact(api, MANIFEST_584["id"], MANIFEST_584["name"], run)
         == MANIFEST_584, "original manifest metadata")
    require_hour([MANIFEST_584["expires_at"]], now)
    raw = unzip(api.download(f"/actions/artifacts/{MANIFEST_584['id']}/zip"),
                MANIFEST_584, "public-site-manifest.json")
    need(digest(raw) == MEMBER_584, "original manifest member digest")
    rows = table(raw, BASE_584)
    need(len(rows) == 78, "original manifest population")
    return rows


def compare_recovery_bytes(api, grant, approved_paths, observe, clock, *, installed=False):
    """Both snapshots come from the independent observer, including artifact and authority pins."""
    before = observe()
    revision = installed_revision(api, grant) if installed else BASE_584
    evidence = deployment(api, revision) if installed else infrastructure_package(api, grant)
    need(before["main"] == revision and before["package"] == evidence, "recovery package binding")
    rows = original_manifest(api, clock())
    files = package(api, evidence)
    need(len(approved_paths) == len(rows) == 78 and set(rows) == set(approved_paths)
         and rows == fingerprint(files), "recovery allowlist or package bytes")
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(live_file, files.items()))
    after = observe()
    same_state(before, after)
    require_hour([grant["expires_at"], MANIFEST_584["expires_at"], evidence["archive"]["expires_at"],
                  evidence["manifest"]["expires_at"], *after["expiries"]], clock())
    return after


def external_baseline_authority():
    # No authenticated, independently administered source for an install grant,
    # E's result and the accepted #585 PRE has been provisioned. A PR input,
    # repository file, environment string or this verifier's own output cannot supply it.
    raise Failure("HOLD: independent install authority and read-only checker E are unavailable")


def infrastructure_pr(api, grant):
    need(grant["repository"] == REPO_ID and grant["ref"] == "refs/heads/main"
         and grant["base"] == BASE_584 and grant["consumer"] == 585
         and grant["purpose"] == BASELINE_TYPE, "recovery approval scope")
    n, head = number(grant["infra_pr"]), sha(grant["head"])
    need(n > 585 and head not in (DATA_HEAD_585, BASE_584)
         and grant["tested"] != "cdb6df7877013d8e119348fcb7e78d88486c96c3"
         and grant["tree"] != DATA_TREE_585, "ineligible infrastructure identity")
    pr = api.get(f"/pulls/{n}")
    need(pr["number"] == n
         and pr["base"]["repo"]["id"] == pr["head"]["repo"]["id"] == REPO_ID
         and pr["base"]["ref"] == "main" and pr["base"]["sha"] == BASE_584
         and pr["head"]["sha"] == head, "approved infrastructure merge")
    infrastructure_commit(api, grant["tested"], grant)
    changed = api.get(f"/pulls/{n}/files?per_page=100")
    need(pr["changed_files"] == len(changed) == len(INFRA_PATHS)
         and {f["filename"]: f["sha"] for f in changed} == grant["blobs"]
         and set(grant["blobs"]) == INFRA_PATHS
         and all(f["status"] in ("added", "modified") for f in changed), "infrastructure paths/blobs")
    tree = api.get("/git/trees/" + sha(grant["tree"]) + "?recursive=1")
    need(tree["sha"] == grant["tree"] and tree["truncated"] is False and
         {f["path"]: f["sha"] for f in tree["tree"]
          if f["path"] in INFRA_PATHS and f["type"] == "blob" and f["mode"] == "100644"} == grant["blobs"],
         "installed infrastructure blobs")
    return pr


def infrastructure_commit(api, commit, grant):
    obj = api.get("/git/commits/" + sha(commit))
    need(obj["sha"] == commit and [p["sha"] for p in obj["parents"]] == [BASE_584, grant["head"]]
         and obj["tree"]["sha"] == grant["tree"], "infrastructure merge parents/tree")


def installed_revision(api, grant):
    pr = infrastructure_pr(api, grant)
    need(pr["merged"] and pr["state"] == "closed", "infrastructure installation pending")
    revision = sha(pr["merge_commit_sha"])
    infrastructure_commit(api, revision, grant)
    return revision


def infrastructure_package(api, grant):
    """Resolve the open PR's exact CI uploads for an independently authorized observer."""
    pr = infrastructure_pr(api, grant)
    need(pr["state"] == "open" and not pr["merged"] and pr["merge_commit_sha"] == grant["tested"],
         "infrastructure trial identity")
    branch = pr["head"]["ref"]
    run = api.get("/actions/workflows/ci.yml/runs?event=pull_request&branch=" + quote(branch, safe="")
                  + "&head_sha=" + grant["head"] + "&per_page=1")["workflow_runs"]
    run = exact_one(run, "latest infrastructure CI")
    need(run["repository"]["id"] == run["head_repository"]["id"] == REPO_ID
         and run["path"] == ".github/workflows/ci.yml" and run["head_branch"] == branch
         and run["head_sha"] == grant["head"] and run["event"] == "pull_request", "infrastructure CI identity")
    finished(run, "infrastructure CI result")
    job = successful_job(jobs(api, run), run, "validate")
    step = exact_one((s for s in job["steps"] if s["name"] == "Test expired Pages baseline recovery boundaries"),
                     "infrastructure regression step")
    finished(step, "infrastructure regression result")
    log = api.logs(job["id"])
    branch_state = api.get("/branches/main")
    rules = api.get("/rules/branches/main")
    need(branch_state["protected"] and branch_state["commit"]["sha"] == BASE_584
         and any(rule["type"] == "required_status_checks" and rule["parameters"]["strict_required_status_checks_policy"]
                 and {"context": "validate", "integration_id": 15368} in rule["parameters"]["required_status_checks"]
                 for rule in rules), "strict infrastructure validate rule")
    check_url = job["check_run_url"]
    check_prefix = API + "/check-runs/"
    need(check_url.startswith(check_prefix), "validate check URL")
    check = api.get("/check-runs/" + str(number(check_url[len(check_prefix):])))
    need(check["app"]["id"] == 15368 and check["name"] == "validate" and check["head_sha"] == grant["head"]
         and check["conclusion"] == "success", "native validate provenance")
    marker = "Infrastructure candidate " + grant["tested"] + " " + grant["tree"]
    need(len(re.findall(r"(?m)^\S+ " + marker + r"\r?$", log)) == 1, "packaged infrastructure trial")
    evidence = dict(sha=grant["tested"], run=run["id"], attempt=run["run_attempt"], job=job["id"])
    for kind in ("archive", "manifest"):
        name = f"infra-public-{kind}-{grant['head']}-{run['id']}-{run['run_attempt']}"
        evidence[kind] = artifact(api, uploaded(log, name), name, run, branch)
    return evidence


def official_baseline_record(api, run_id, revision, grant):
    # This dedicated workflow and issuer must be named by the external grant.
    path = grant["workflow"]
    listing = api.get(f"/actions/workflows/{number(grant['workflow_id'])}/runs"
                      f"?event=workflow_dispatch&branch=main&head_sha={revision}&per_page=100")
    runs = listing["workflow_runs"]
    need(listing["total_count"] == len(runs) and runs, "incomplete recovery run history")
    successes = []
    for item in runs:
        rid = number(item["id"])
        for attempt in range(1, number(item["run_attempt"]) + 1):
            run = api.get(f"/actions/runs/{rid}/attempts/{attempt}")
            run_identity(run, path, revision, {"workflow_dispatch"})
            need(run["id"] == rid and run["run_attempt"] == attempt and run["workflow_id"] == grant["workflow_id"]
                 and run["actor"]["id"] == run["triggering_actor"]["id"] == grant["issuer"]
                 and run["status"] == "completed", "unresolved recovery attempt or issuer")
            rows = jobs(api, run)
            job = exact_one((j for j in rows if j["name"] == grant["job_name"]), "recovery job identity")
            need(job["run_id"] == rid and job["run_attempt"] == attempt and job["head_sha"] == revision
                 and job["status"] == "completed", "recovery job attribution")
            log = api.logs(job["id"])
            requests = re.findall(r"(?m)^\S+ EXPIRED_PAGES_REQUEST ([0-9a-f]{64})\r?$", log)
            need(requests == [grant["request_sha256"]], "ambiguous recovery request")
            lines = re.findall(r"(?m)^\S+ " + BASELINE_LINE + r"(\{[^\r\n]*\})\r?$", log)
            if run["conclusion"] == "success":
                finished(job, "recovery job result")
                step = exact_one((s for s in job["steps"] if s["name"] == grant["step"]), "recovery step")
                finished(step, "recovery step result")
                record = parse(exact_one(lines, "unique recovery success line"))
                successes.append((dict(run=rid, attempt=attempt, job=job["id"]), record))
            else:
                need(not lines and run["conclusion"] in ("failure", "cancelled", "timed_out"),
                     "ambiguous previous recovery result")
    identity, receipt = exact_one(successes, "unique successful recovery attempt")
    need(identity["run"] == run_id, "recovery run reference")
    return identity, receipt


def recovered_baseline(api, spec, run_id, accepted_pre=None):
    need(spec["pr"] == 585 and spec["phase"] == ("postdeploy" if accepted_pre else "premerge")
         and spec["H"] != DATA_HEAD_585, "recovery consumer scope")
    # The adapter must independently authenticate the immutable grant (including
    # its signers, version, expiry and reviewed packet), the approved request and
    # E's measured code, read-only runner, actor, inputs and immutable output.
    # It cannot be selected via a workflow input. Production currently fails closed.
    authority = external_baseline_authority()
    grant = authority.install_grant()
    revision = installed_revision(api, grant)
    need(spec["B"] == revision and spec["W"] == (spec["M"] if accepted_pre else revision)
         and refs(api, spec)["main"] == spec["W"], "recovery Main or installation")
    identity, receipt = official_baseline_record(api, number(run_id), revision, grant)
    # Digest is independently authenticated, not a digest declared by the receipt.
    need(document_digest(receipt) == authority.receipt_digest(identity)
         and receipt["type"] == BASELINE_TYPE and receipt["purpose"] == BASELINE_TYPE
         and receipt["consumer"] == 585 and receipt["grant"] == grant["identity"]
         and receipt["request_sha256"] == grant["request_sha256"] and receipt["issuer"] == identity
         and receipt["infra_pr"] == grant["infra_pr"] and receipt["B"] == BASE_584 and receipt["I"] == revision
         and receipt["H_infra"] == grant["head"] and receipt["tested"] == grant["tested"]
         and receipt["tree"] == grant["tree"] and receipt["E"] == grant["checker_evidence"]
         and receipt["original"] == dict(post=POST_584, pre=PRE_584, manifest=MANIFEST_584)
         and receipt["start"] == receipt["end"] and receipt["end"]["core"] == verify_core(api, revision)
         and (receipt["files"], receipt["http200"], receipt["differences"]) == (78, 78, 0),
         "recovery receipt authority or lineage")
    pin = receipt["end"]["active"]
    need(pin["sha"] == revision and deployment(api, revision, pin if accepted_pre else None) == pin,
         "recovery active deployment changed")
    link = dict(type=BASELINE_TYPE, **identity, request_sha256=grant["request_sha256"],
                grant=grant["identity"], receipt_sha256=document_digest(receipt), I=revision)
    if not accepted_pre:
        pr = api.get("/pulls/585")
        trial = api.get("/git/commits/" + sha(pr["merge_commit_sha"]))
        need([parent["sha"] for parent in trial["parents"]] == [revision, spec["H"]],
             "consumer trial parents")
        observation = authority.consumer_observation(spec)
        need(observation["tested"] == trial["sha"] == pr["merge_commit_sha"]
             and observation["tree"] == trial["tree"]["sha"] and observation["head"] == spec["H"]
             and observation["base"] == revision, "consumer CI/review observation")
        link["consumer"] = observation
    if accepted_pre:
        pre, prior = accepted_pre
        link["consumer"] = authority.accepted_observation(prior)
        need(pre["prior"] == link and pre["end"]["active"] == pre["end"]["baseline"] == pin
             and pre["end"]["refs"]["main"] == revision
             and authority.accepted_pre(spec["M"]) == dict(**prior, receipt_sha256=document_digest(pre)),
             "recovery accepted PRE binding")
        cm = api.get("/git/commits/" + spec["M"])
        need([p["sha"] for p in cm["parents"]] == [revision, spec["H"]]
             and cm["tree"]["sha"] == link["consumer"]["tree"], "consumer merge parents/tree")
    require_hour([grant["expires_at"], receipt["expires_at"], pin["archive"]["expires_at"],
                  pin["manifest"]["expires_at"]], datetime.now(timezone.utc))
    return pin, link


def recheck_recovered_pre(api, spec, record):
    link = record["prior"]
    pin, current = recovered_baseline(api, spec, link["run"])
    need(link == current and record["end"]["baseline"] == record["end"]["active"] == pin,
         "recovery PRE origin or pin")


def prior_pin(api, spec, proof):
    if isinstance(proof, str) and proof.startswith(BASELINE_TYPE + ":"):
        need(spec["phase"] == "premerge", "recovery reference only for PRE")
        return recovered_baseline(api, spec, number(proof.split(":", 1)[1]))
    if not proof:
        need(spec["phase"] == "postdeploy" and spec["B"] == BOOT_SHA, "missing prior formal PASS")
        return BOOT, None
    pre = spec["phase"] == "premerge"
    prior, job = pass_record(api, proof, "postdeploy" if pre else "premerge", spec["B"])
    if pre:
        need(prior["M"] == spec["B"], "previous postdeploy Main")
    else:
        need(all(prior[k] == spec[k] for k in ("B", "H", "pr")), "previous premerge Base/Head/PR")
    identity = dict(run=prior["run"], attempt=prior["attempt"], job=job)
    link = prior.get("prior") or {}
    if not pre and link.get("type") == BASELINE_TYPE:
        recovered_baseline(api, spec, link["run"], (prior, identity))
        identity["baseline_receipt"] = link
    return prior["end"]["active"], identity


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
        if pre and (prior or {}).get("type") == BASELINE_TYPE:
            recheck_recovered_pre(api, spec, dict(prior=prior, end=end))
        elif not pre and "baseline_receipt" in (prior or {}):
            need(prior_pin(api, spec, data["proof_run"]) == (pin, prior), "final PRE lineage")
            require_hour([end[side][kind]["expires_at"] for side in ("active", "baseline")
                          for kind in ("archive", "manifest")], datetime.now(timezone.utc))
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
        if (record["prior"] or {}).get("type") == BASELINE_TYPE:
            recheck_recovered_pre(api, spec, record)
    elif "baseline_receipt" in (record["prior"] or {}):
        end = record["end"]
        pin, prior = prior_pin(api, spec, record["prior"]["run"])
        need(prior == record["prior"] and pin == end["baseline"], "accepted POST recovery lineage")
        same_state(end, snapshot(api, spec, pin))
        require_hour([end[side][kind]["expires_at"] for side in ("active", "baseline")
                      for kind in ("archive", "manifest")], datetime.now(timezone.utc))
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
    args = cli.parse_args()
    if args.cmd == "test-recovery":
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
