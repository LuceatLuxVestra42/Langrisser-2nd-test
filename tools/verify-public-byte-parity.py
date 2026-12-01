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
    raw = data.get("candidate", "").encode()
    pre = spec["phase"] == "premerge"
    need(not data.get("merged") if pre else not raw, "unexpected phase input")
    candidate = table(raw, spec["H"]) if pre else None
    print("Comparison request " + compact(dict(**spec, run=run["id"], attempt=run["run_attempt"])), flush=True)
    pin, prior = prior_pin(api, spec, data.get("proof_run"))
    start = snapshot(api, spec, pin)
    print("Starting evidence " + compact(start), flush=True)
    count = compare_packages(api, start, candidate)
    end = snapshot(api, spec, pin)
    same_state(start, end)
    result = dict(**spec, repo=REPO_ID, ref=env["GITHUB_REF"], run=run["id"], attempt=run["run_attempt"],
                  prior=prior, candidate_sha256=digest(raw) if pre else None, end=end, files=count,
                  http200=count, differences=0, completed_utc=datetime.now(timezone.utc).isoformat())
    print(RECEIPT + compact(result))
    with open(env["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        print(f"## {spec['phase']} PASS\n\n{count} files matched. {count} live HTTP 200. Zero differences.\n",
              "```json", json.dumps(result, indent=2), "```", sep="\n", file=summary)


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
    raw = compact(dict(schemaVersion=1, sourceSha=head, files=[
        dict(path=p, bytes=size, sha256=h) for p, (size, h) in sorted(actual.items())
    ])).encode()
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


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="cmd", required=True)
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
    args = cli.parse_args()
    if args.cmd == "candidate":
        candidate_input(args)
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
