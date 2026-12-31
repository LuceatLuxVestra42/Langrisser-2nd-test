"""Temporary same-repository read-only proof. Never deploys Pages."""
import json
import time

from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

spec = spec_from_file_location("guard", Path(__file__).with_name("verify-pages-zero-diff.py"))
guard = module_from_spec(spec)
spec.loader.exec_module(guard)
parity = guard.parity
EXPECTED = json.loads(r'''{"archive":{"digest":"sha256:fa65185e04db79e5577a8da61fdeb97fa72926d3edb5369f1171e2cf9bf7ee5e","expired":false,"expires_at":"2027-01-01T06:44:46Z","id":18310133228,"name":"github-pages","run":52917873683,"size":10422455},"attempt":1,"build":163830674670,"deploy":163831317030,"deployment":8978820074,"manifest":{"digest":"sha256:1fb58761ae9aa49ed3082bbbbbdeb49633c3e6db8970da011401550a539d443a","expired":false,"expires_at":"2027-01-14T06:44:48Z","id":18309759333,"name":"pages-source-manifest-448349515d7d7c1748dd95babcdc0f7f4566076a","run":52917873683,"size":4242},"pages":52917873683,"sha":"448349515d7d7c1748dd95babcdc0f7f4566076a","status":26266835006}''')
POST_RUN = 52918212083
POST_JOB = 163831777440


def timed(label, function):
    start = time.monotonic()
    try:
        value = function()
    except Exception:
        print(json.dumps({"probe": label, "status": "FAIL", "seconds": round(time.monotonic() - start, 3)}))
        raise SystemExit(1) from None
    print(json.dumps({"probe": label, "status": "PASS", "seconds": round(time.monotonic() - start, 3)}))
    return value


def main():
    api = parity.GitHub()
    sha = EXPECTED["sha"]

    def verify_post():
        post, job = parity.pass_record(api, POST_RUN, "postdeploy", sha)
        parity.need(job == POST_JOB and post["attempt"] == 1 and post["files"] == 78
                    and post["http200"] == 78 and post["end"]["active"] == EXPECTED,
                    "unexpected certified production POST")
        return post

    timed("official-post-job-log", verify_post)
    pins = timed("production-deployment-logs-and-artifact-metadata",
                 lambda: parity.deployment(api, sha, EXPECTED))
    rows = timed("production-source-manifest-ZIP", lambda: guard.manifest(api, pins["manifest"], sha))
    parity.need(parity.digest(parity.compact(rows).encode()) == guard.CERTIFIED_INVENTORY,
                "inventory pin mismatch")
    size = timed("production-Pages-ZIP-one-streamed-TAR-pass",
                 lambda: guard.verify_current_archive(api, pins["archive"], rows))
    timed("previous-artifact-requery", lambda: guard.recheck_previous_artifacts(api, pins))
    print(json.dumps({"files": len(rows), "downloadedArchiveBytes": size,
                      "downloadedManifestBytes": pins["manifest"]["size"], "postRun": POST_RUN,
                      "pagesRun": pins["pages"]}))


if __name__ == "__main__":
    main()
