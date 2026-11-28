#!/usr/bin/env bash
# Post-deploy checks: security headers, /api/explain on the E0 fixture, and the rate limiter.
# Usage: scripts/smoke.sh https://your-deployment.vercel.app
set -u
URL="${1:?usage: scripts/smoke.sh <base-url>}"
echo "--- headers"
curl -sI "$URL/" | grep -iE "content-security-policy|strict-transport|x-content-type|x-frame" | cut -c1-120
echo "--- /api/explain (E0 fixture)"
curl -s -X POST "$URL/api/explain" -H 'content-type: application/json' --data @tests/fixtures/e0-request.json | python3 -c 'import sys,json; d=json.load(sys.stdin); print(d.get("source"), d.get("fallbackReason",""), d.get("replacedFields",""))'
echo "--- GET is rejected"
curl -s -o /dev/null -w "%{http_code}\n" "$URL/api/explain"
echo "--- 8 rapid POSTs (a 429 is expected only if the limiter instance is shared; otherwise a warning, not a failure)"
for i in $(seq 1 8); do curl -s -o /dev/null -w "%{http_code} " -X POST "$URL/api/explain" -H 'content-type: application/json' --data @tests/fixtures/e0-request.json; done; echo
