#!/usr/bin/env python3
"""Exercise the STAGED `spa-404-status` viewer-response function through the real AWS API.

The sibling of `test_cloudfront_function.py`, which covers `spa-rewrite` on viewer-REQUEST.
This one covers the viewer-RESPONSE half, and the event shape is different: it carries a
`response` object, which is the thing the function mutates.

    python scripts/test_cloudfront_404_function.py [DEVELOPMENT|LIVE]

WHAT THIS CAN AND CANNOT PROVE
==============================
It proves the DECISION LOGIC: given a request carrying the mark and a 200 response, the
status becomes 404; given anything else, the response is returned untouched.

It cannot prove that the mark set by `spa-rewrite` in viewer-request actually REACHES the
viewer-response event on the real request path, because `test-function` replays an event the
caller invents -- the mark is here because this file put it here. That question is only
answerable in production, which is why the function emits `x-vq-saw-mark` and why the
deployment is safe to make: with no mark the function changes nothing, so the worst case is
the soft 404 that production already serves.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import time

NAME = "spa-404-status"

#: Must match MARK_HEADER in infra/cloudfront/spa-404-status.js and spa-rewrite-v2.js.
MARK_HEADER = "x-vq-notfound"

#: (label, mark, origin status, expected status, expect promotion header)
CASES = [
    # The case the function exists for.
    ("marked + 200 -> promoted", "1", 200, 404, True),
    # A DIRECT request for the error page. `request.uri` reads /404.html for this AND for a
    # rewritten unknown route, which is why the mark, not the URI, is the discriminator: the
    # brief requires /404.html itself to keep answering 200.
    ("unmarked + 200 -> untouched", None, 200, 200, False),
    # Never rewrite a redirect. spa-rewrite issues 301s for the .html duplicates, and
    # turning one into a 404 would break canonicalisation.
    ("marked + 301 -> untouched", "1", 301, 301, False),
    # Never mask a real origin failure as a 404.
    ("marked + 503 -> untouched", "1", 503, 503, False),
    ("marked + 403 -> untouched", "1", 403, 403, False),
    # A mark with an unexpected value is not the mark. Fails closed.
    ("mark='0' + 200 -> untouched", "0", 200, 200, False),
]


def aws(*args: str, attempts: int = 5) -> str:
    """Run an AWS CLI command, retrying CloudFront's transient internal errors.

    Same retry reasoning as the viewer-request harness: `TestFunction` answers
    `ServiceUnavailable` often enough that one attempt makes a red result ambiguous.
    """
    last = ""
    for attempt in range(attempts):
        p = subprocess.run(["aws", *args], capture_output=True, text=True,
                           shell=os.name == "nt")  # Windows needs a shell to find aws.cmd
        if p.returncode == 0:
            return p.stdout.strip()
        last = p.stderr[:600]
        if "ServiceUnavailable" not in last and "internal error" not in last:
            break
        time.sleep(2 * (attempt + 1))
    raise SystemExit(f"aws {' '.join(args)} failed after {attempts} attempt(s):\n{last}")


def main() -> int:
    stage = (sys.argv[1] if len(sys.argv) > 1 else "DEVELOPMENT").upper()
    etag = aws("cloudfront", "describe-function", "--name", NAME,
               "--stage", stage, "--query", "ETag", "--output", "text")
    print(f"stage={stage}  ETag={etag}\n")

    passed, failures = 0, []
    fd, path = tempfile.mkstemp(suffix=".json")
    os.close(fd)
    try:
        for label, mark, origin_status, want_status, want_promoted in CASES:
            headers = {"host": {"value": "www.vyomquant.in"}}
            if mark is not None:
                headers[MARK_HEADER] = {"value": mark}

            # THE FULL EVENT SHAPE IS REQUIRED, exactly as for viewer-request: a minimal
            # payload makes TestFunction answer `ServiceUnavailable` rather than naming the
            # missing field. `response` is the addition that makes this a viewer-response
            # event.
            event = {
                "version": "1.0",
                "context": {
                    "distributionDomainName": "d7d88qs4jmch.cloudfront.net",
                    "distributionId": "EEOXECPHQ8SR0",
                    "eventType": "viewer-response",
                    "requestId": "test-request-id",
                },
                "viewer": {"ip": "198.51.100.11"},
                "request": {
                    "method": "GET",
                    "uri": "/404.html",
                    "querystring": {},
                    "headers": headers,
                    "cookies": {},
                },
                "response": {
                    "statusCode": origin_status,
                    "statusDescription": "OK" if origin_status == 200 else "Other",
                    "headers": {"content-type": {"value": "text/html"}},
                    "cookies": {},
                },
            }
            with open(path, "w", encoding="utf-8") as fh:
                json.dump(event, fh)

            raw = aws("cloudfront", "test-function", "--name", NAME, "--if-match", etag,
                      "--stage", stage, "--event-object", f"fileb://{path}",
                      "--output", "json")
            result = json.loads(raw)["TestResult"]

            if result.get("FunctionErrorMessage"):
                failures.append(f"{label}: function error {result['FunctionErrorMessage']}")
                continue

            out = json.loads(result["FunctionOutput"])
            response = out.get("response") or {}
            got_status = response.get("statusCode")
            promoted = "x-vq-softnotfound" in (response.get("headers") or {})
            # Anything else beginning `x-vq-` would be a reintroduced diagnostic header. The
            # three that existed were removed once production answered the question they were
            # added for; see the module docstring and spa-404-status.js.
            extra = sorted(
                h for h in (response.get("headers") or {})
                if h.startswith("x-vq-") and h != "x-vq-softnotfound"
            )

            problems = []
            if got_status != want_status:
                problems.append(f"status {got_status}, wanted {want_status}")
            if promoted != want_promoted:
                problems.append(f"promotion header {promoted}, wanted {want_promoted}")

            if extra:
                problems.append(f"unexpected diagnostic header(s): {extra}")

            if problems:
                failures.append(f"{label}: " + "; ".join(problems))
                print(f"  FAIL  {label:34} {'; '.join(problems)}")
            else:
                passed += 1
                promoted_note = " promoted" if promoted else ""
                print(f"  PASS  {label:34} -> {got_status}{promoted_note}")
    finally:
        os.unlink(path)

    print(f"\nstage {stage}: {passed} passed, {len(failures)} failed")
    for f in failures:
        print(f"  - {f}")
    if failures:
        return 1
    print(f"All {passed} CloudFront API cases passed against {stage}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
