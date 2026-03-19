#!/usr/bin/env bash
set -euo pipefail

# Minimal staging smoke-check template for the Web SaaS.
# Replace APP_URL with your real staging domain before use.
# Do not put secrets, cookies, or magic-link URLs into this file.

APP_URL="${APP_URL:-https://staging.example.com}"

echo "== Landing =="
curl -I -sS "${APP_URL}" | sed -n '1,10p'
echo "Expectation: 200/307 and the landing page is reachable."
echo

echo "== Workspace routes =="
for path in /prd /debug /checklist /history; do
  echo "-- ${path}"
  curl -I -sS "${APP_URL}${path}" | sed -n '1,10p'
done
echo "Expectation: pages render, not 500."
echo

echo "== Anonymous history safety =="
curl -sS "${APP_URL}/api/history" | sed -n '1,80p'
echo "Expectation: unauthenticated/unavailable safe payload, never private data."
echo

echo "== Manual checks =="
echo "1. Open ${APP_URL}/ops and confirm it is not blocked."
echo "2. Open ${APP_URL}/login and send a magic link."
echo "3. Complete login from /history and confirm you return to /history."
echo "4. Run one PRD, one Debug, one Checklist generation."
echo "5. Confirm PostHog receives landing_view, click_primary_cta, start_*, success_*."
echo "6. Trigger one controlled server-side error and confirm Sentry captures it."
