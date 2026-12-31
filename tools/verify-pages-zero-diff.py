"""Read-only Pages gate for unchanged public bytes on both entry points."""
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import importlib.util
import io
import json
import os
import re
import tarfile
from urllib.parse import urlsplit
import zipfile
from pathlib import Path


source = Path(__file__).with_name("verify-public-byte-parity.py")
spec = importlib.util.spec_from_file_location("public_byte_parity", source)
parity = importlib.util.module_from_spec(spec)
spec.loader.exec_module(parity)

PAGES = ".github/workflows/pages.yml"
CORE = ".github/workflows/ci.yml"
ENVIRONMENT = "github-pages"
GUARD_STEP = "Require certified zero-diff before Pages deployment"
PUBLISH_STEP = "Deploy validated Pages artifact"
HISTORY_LIMIT = 12
ARCHIVE_LIMIT = 32 * 1024 * 1024
TAR_OVERHEAD_LIMIT = 4 * 1024 * 1024
BLOCK_SIZE = 64 * 1024
# The authorized zero-diff lineage starts at the official acceptance of #799.
CERTIFIED_INVENTORY = "3462dba42ff041f704f8f0df6c63578033d4386799c84f537e3c999001e34a82"


def page_run(api, run_id, event, revision, workflow_sha, payload):
    run = api.get(f"/actions/runs/{run_id}")
    parity.run_identity(run, PAGES, revision, {event})
    parity.need(run["id"] == run_id and run["run_attempt"] == 1 and workflow_sha == revision,
                "Pages run, first attempt or workflow SHA mismatch")
    if event == "workflow_run":
        parent = payload["workflow_run"]
        parity.need(payload["action"] == "completed", "unexpected CI activity")
        parity.run_identity(parent, CORE, revision, {"push"})
        parity.finished(parent, "parent CI event result")
        core = api.get(f"/actions/runs/{parity.number(parent['id'])}")
        parity.need(core["id"] == parent["id"] and core["run_attempt"] == parent["run_attempt"],
                    "CI event attempt changed")
    else:
        parity.need(event == "workflow_dispatch", "unrecognized Pages event")
        selected = parity.verify_core(api, revision)
        core = api.get(f"/actions/runs/{selected['run']}")
        parity.need(core["run_attempt"] == selected["attempt"], "manual Pages CI changed")
    parity.run_identity(core, CORE, revision, {"push"})
    parity.finished(core, "Main CI result")
    parity.successful_job(parity.jobs(api, core), core, "validate")
    rows = parity.jobs(api, run)
    build = parity.successful_job(rows, run, "build")
    deploy = parity.exact_one((job for job in rows if job["name"] == "deploy"), "Pages deploy job")
    parity.need(deploy["run_id"] == run_id and deploy["run_attempt"] == 1
                and deploy["head_sha"] == revision and deploy["status"] == "in_progress",
                "unexpected Pages deploy job identity")
    return run, core, build, deploy["id"]


def deployment_status(api, deployment):
    dep_id = parity.number(deployment["id"])
    return parity.exact_one(api.get(f"/deployments/{dep_id}/statuses?per_page=1"),
                            "Pages deployment status missing or ambiguous")


def verify_no_publication(api, dep, latest):
    """Skip only terminal Actions records with an unexecuted Pages step."""
    parity.need(latest["state"] == "failure" and dep["environment"] == ENVIRONMENT
                and dep["ref"] == "main" and dep["performed_via_github_app"]["id"] == 15368,
                "historical deployment outcome ambiguous")
    match = re.fullmatch(re.escape(parity.WEB) + r"/actions/runs/(\d+)/job/(\d+)", latest["log_url"])
    parity.need(match, "historical Pages deployment job unknown")
    run_id, job_id = map(int, match.groups())
    run = api.get(f"/actions/runs/{run_id}")
    parity.run_identity(run, PAGES, dep["sha"], {"workflow_run", "workflow_dispatch"})
    parity.need(run["id"] == run_id and run["run_attempt"] == 1
                and run["status"] == "completed" and run["conclusion"] == "failure",
                "historical Pages run outcome ambiguous")
    job = parity.exact_one((j for j in parity.jobs(api, run) if j["name"] == "deploy"),
                           "historical Pages deploy job ambiguous")
    parity.need(job["id"] == job_id and job["run_id"] == run_id and job["run_attempt"] == 1
                and job["head_sha"] == dep["sha"] and job["status"] == "completed"
                and job["conclusion"] == "failure", "historical Pages job outcome ambiguous")
    for name, result in ((GUARD_STEP, "failure"), (PUBLISH_STEP, "skipped")):
        step = parity.exact_one((x for x in job["steps"] if x["name"] == name),
                                "historical Pages step unavailable")
        parity.need(step["status"] == "completed" and step["conclusion"] == result,
                    "historical Pages publication may have run")
    statuses = api.get(f"/deployments/{dep['id']}/statuses?per_page=20")
    parity.need(0 < len(statuses) < 20 and statuses[0] == latest
                and all(x["log_url"] == latest["log_url"] and
                        x["state"] in {"waiting", "queued", "pending", "in_progress", "failure"}
                        for x in statuses), "historical Pages status history ambiguous")


def observed_deployment(api, revision, run, deploy_job):
    entries = api.get(f"/deployments?environment={ENVIRONMENT}&per_page={HISTORY_LIMIT}")
    parity.need(bool(entries), "no previous Pages deployment")
    own = None
    if entries[0]["sha"] == revision:
        dep = entries.pop(0)
        status = deployment_status(api, dep)
        parity.need(dep["environment"] == ENVIRONMENT and dep["ref"] == "main"
                    and dep["performed_via_github_app"]["id"] == 15368
                    and status["state"] in {"waiting", "queued", "pending", "in_progress"}
                    and status["log_url"] == f"{parity.WEB}/actions/runs/{run}/job/{deploy_job}",
                    "current commit already has a Pages deployment or unknown pending owner")
        own = dep["id"]
    prior = api.get(f"/deployments?environment={ENVIRONMENT}&sha={revision}&per_page=2")
    parity.need([item["id"] for item in prior] == ([] if own is None else [own]),
                "Pages deployment already recorded for this commit")
    for dep in entries:
        status = deployment_status(api, dep)
        if status["state"] == "success":
            parity.need(status["environment_url"] == parity.SITE, "previous Pages site mismatch")
            return (parity.sha(dep["sha"]), parity.number(dep["id"]), parity.number(status["id"])), own
        verify_no_publication(api, dep, status)
    raise parity.Failure("no certified active deployment within bounded Pages history")


def accepted_baseline(api, revision, identity):
    # A later successful PRE on the active base does not certify a deployment.
    result = api.get(f"/actions/workflows/public-byte-parity.yml/runs?head_sha={revision}"
                     "&event=workflow_dispatch&branch=main&status=success&per_page=20")
    runs = result["workflow_runs"]
    parity.need(result["total_count"] == len(runs) and bool(runs), "baseline POST run listing")
    matches = []
    for item in runs:
        parity.run_identity(item, parity.WORKFLOW, revision, {"workflow_dispatch"})
        parity.finished(item, "baseline comparison result")
        parity.need(item["run_attempt"] == 1, "baseline comparison rerun")
        job = parity.successful_job(parity.jobs(api, item), item, parity.JOB)
        parity.finished(parity.exact_one(
            (step for step in job["steps"] if step["name"] == parity.STEP), "comparison step"),
            "comparison step conclusion")
        lines = re.findall(r"(?m)^\S+ " + parity.RECEIPT + r"(\{[^\r\n]*\})\r?$", api.logs(job["id"]))
        record = parity.parse(parity.exact_one(lines, "unique comparison receipt"))
        parity.need(record["repo"] == parity.REPO_ID and record["W"] == revision
                    and record["ref"] == "refs/heads/main" and record["run"] == item["id"]
                    and record["attempt"] == 1 and record["differences"] == 0,
                    "comparison receipt identity")
        if record["phase"] == "premerge":
            continue
        parity.need(record["phase"] == "postdeploy", "unknown comparison phase")
        job = job["id"]
        active = record["end"]["active"]
        if (active["sha"], active["deployment"], active["status"]) == identity:
            parity.need(record["files"] == 78 and record["http200"] == 78
                        and record["M"] == record["W"] == revision, "baseline POST coverage")
            matches.append((record, job))
    return parity.exact_one(matches, "missing or ambiguous POST for exact active deployment")


def manifest(api, meta, revision):
    raw = api.download(f"/actions/artifacts/{meta['id']}/zip")
    rows = parity.table(parity.unzip(raw, meta, "public-site-manifest.json"), revision)
    parity.need(len(rows) == 78, "Pages inventory must contain exactly 78 files")
    return rows


def current_artifacts(api, run, upload_log, revision):
    result = {}
    for key, name in (("archive", ENVIRONMENT), ("manifest", f"pages-source-manifest-{revision}")):
        ident = parity.uploaded(upload_log, name)
        result[key] = parity.artifact(api, ident, name, run)
    available = api.get(f"/actions/runs/{run['id']}/artifacts?name={ENVIRONMENT}&per_page=2")
    item = parity.exact_one(available["artifacts"], "missing or duplicate Pages upload name")
    parity.need(available["total_count"] == 1 and item["id"] == result["archive"]["id"],
                "deploy action artifact selector mismatch")
    return result


def bounded_archive(api, meta):
    """Download the current ZIP only, bounded by official size and a hard cap."""
    size = meta["size"]
    parity.need(0 < size <= ARCHIVE_LIMIT, "current Pages ZIP exceeds size limit")
    path = f"/actions/artifacts/{parity.number(meta['id'])}/zip"
    with parity.http(parity.API + path, api.headers) as response:
        if response.status == 200:
            return response.read(size + 1)
        parity.need(response.status == 302, "current Pages ZIP download unavailable")
        location = response.headers["Location"]
        target = urlsplit(location)
        parity.need(target.scheme == "https" and target.hostname and not target.username
                    and not target.password, "current Pages ZIP redirect origin")
    return parity.read_ok(location, {}, "current Pages ZIP download", size)


def verify_current_archive(api, meta, rows):
    """Hash each current tar file once without extracting files to disk."""
    raw = bounded_archive(api, meta)
    parity.need(len(raw) == meta["size"] and "sha256:" + parity.digest(raw) == meta["digest"],
                "current Pages ZIP size or digest")
    directories = {"."}
    for path in rows:
        parts = path.split("/")
        directories.update("/".join(parts[:index]) for index in range(1, len(parts)))
    seen, files = set(), set()
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        member = parity.exact_one(archive.infolist(), "current Pages ZIP member count")
        parity.need(member.orig_filename == "artifact.tar"
                    and member.file_size <= sum(size for size, _ in rows.values()) + TAR_OVERHEAD_LIMIT,
                    "current Pages TAR name or uncompressed size limit")
        with archive.open(member) as source, tarfile.open(fileobj=source, mode="r|") as tar:
            for item in tar:
                path = item.name.removeprefix("./") or "."
                if path != ".":
                    parity.path_name(path)
                parity.need(path not in seen, "duplicate current TAR path")
                seen.add(path)
                if item.isdir():
                    parity.need(path in directories, "unexpected current TAR directory")
                    continue
                parity.need(item.type in (tarfile.REGTYPE, tarfile.AREGTYPE) and not item.issparse()
                            and path in rows and item.size == rows[path][0],
                            "unexpected current TAR file, type or length")
                digest = sha256()
                with tar.extractfile(item) as body:
                    for chunk in iter(lambda: body.read(BLOCK_SIZE), b""):
                        digest.update(chunk)
                parity.need(digest.hexdigest() == rows[path][1], "current TAR file digest mismatch")
                files.add(path)
    parity.need(files == rows.keys(), "current TAR missing public files")
    return len(raw)


def recheck_previous_artifacts(api, prior):
    run = api.get(f"/actions/runs/{prior['pages']}")
    parity.run_identity(run, PAGES, prior["sha"], {"workflow_run", "workflow_dispatch"})
    parity.finished(run, "previous Pages run changed")
    parity.need(run["id"] == prior["pages"] and run["run_attempt"] == prior["attempt"],
                "previous Pages attempt changed")
    for key in ("archive", "manifest"):
        pin = prior[key]
        parity.need(parity.artifact(api, pin["id"], pin["name"], run) == pin,
                    "previous Pages artifact drift")


def main_is(api, revision):
    parity.need(api.get("/git/ref/heads/main")["object"]["sha"] == revision, "Main drift")


def baseline_margin(prior):
    cutoff = datetime.now(timezone.utc) + timedelta(minutes=90)
    for key in ("archive", "manifest"):
        parity.need(datetime.fromisoformat(prior[key]["expires_at"]) >= cutoff,
                    "certified baseline artifact has less than 90 minutes left")


def verify(api, run_id, event, revision, workflow_sha, payload):
    main_is(api, revision)
    run, core, build, deploy_job = page_run(api, run_id, event, revision, workflow_sha, payload)
    identity, own = observed_deployment(api, revision, run_id, deploy_job)
    previous_sha = identity[0]
    record, job = accepted_baseline(api, previous_sha, identity)
    prior = parity.deployment(api, previous_sha, record["end"]["active"])
    baseline_margin(prior)
    upload_log = api.logs(build["id"])
    target = current_artifacts(api, run, upload_log, revision)
    baseline_rows = manifest(api, prior["manifest"], previous_sha)
    parity.need(parity.digest(parity.compact(baseline_rows).encode()) == CERTIFIED_INVENTORY,
                "active manifest differs from certified #799 public inventory")
    rows = manifest(api, target["manifest"], revision)
    parity.need(baseline_rows == rows,
                "zero-diff policy: public paths, lengths or SHA-256 differ")
    archive_bytes = verify_current_archive(api, target["archive"], rows)
    # Recheck artifact provenance and mutable GitHub state at the handoff.
    live, core_end, build_end, deploy_end = page_run(api, run_id, event, revision, workflow_sha, payload)
    parity.need(live["run_attempt"] == run["run_attempt"] and core_end["id"] == core["id"]
                and core_end["run_attempt"] == core["run_attempt"] and build_end["id"] == build["id"]
                and deploy_end == deploy_job,
                "Pages CI or build drift")
    parity.need(observed_deployment(api, revision, run_id, deploy_job) == (identity, own),
                "active Pages deployment drift")
    parity.need(current_artifacts(api, run, upload_log, revision) == target, "Pages artifact drift")
    recheck_previous_artifacts(api, prior)
    baseline_margin(prior)
    main_is(api, revision)
    return dict(source=revision, run=run_id, attempt=1, core=core["id"], build=build["id"],
                baselinePost=record["run"], baselinePostJob=job, baseline=list(identity), ownDeployment=own,
                artifacts=target, currentArchiveBytes=archive_bytes, files=78, differences=0)


if __name__ == "__main__":
    env = os.environ
    parity.need(env["GITHUB_REPOSITORY"] == parity.REPO
                and env["GITHUB_REPOSITORY_ID"] == str(parity.REPO_ID)
                and env["GITHUB_REF"] == "refs/heads/main"
                and env["GITHUB_WORKFLOW_REF"] == f"{parity.REPO}/{PAGES}@refs/heads/main"
                and env["GITHUB_RUN_ATTEMPT"] == "1", "unexpected Pages runner identity")
    payload = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_bytes())
    result = verify(parity.GitHub(), parity.number(env["GITHUB_RUN_ID"]), env["GITHUB_EVENT_NAME"],
                    parity.sha(env["PAGES_SOURCE_SHA"]), parity.sha(env["GITHUB_WORKFLOW_SHA"]), payload)
    print("Pages zero-diff " + parity.compact(result))
