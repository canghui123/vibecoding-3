#!/usr/bin/env bash
set -euo pipefail

# Web SaaS staging smoke checks.
# Replace APP_URL before use. This script does not need secrets.
# It performs only anonymous-safe checks automatically.
# Authenticated isolation checks stay manual and are covered in:
#   scripts/staging/verify-auth-history-isolation.template.sh

APP_URL="${APP_URL:-https://staging.example.com}"
EXPECTED_OPS_GRADE="${EXPECTED_OPS_GRADE:-degraded}"

echo "== 1. Landing =="
landing_headers="$(curl -sS -I "${APP_URL}")"
echo "${landing_headers}" | sed -n '1,10p'
echo "${landing_headers}" | grep -Eq '200|307|308' || {
  echo "Landing check failed"
  exit 1
}
echo

echo "== 2. /ops =="
ops_html="$(curl -sS "${APP_URL}/ops")"
echo "${ops_html}" | sed -n '1,20p'
printf '%s' "${ops_html}" | grep -q '环境状态摘要' || {
  echo "/ops page is not reachable or did not render"
  exit 1
}
printf '%s' "${ops_html}" | grep -q "${EXPECTED_OPS_GRADE}" || {
  echo "/ops did not include expected grade: ${EXPECTED_OPS_GRADE}"
  exit 1
}
echo

echo "== 3. /login =="
login_headers="$(curl -sS -I "${APP_URL}/login")"
echo "${login_headers}" | sed -n '1,10p'
echo "${login_headers}" | grep -Eq '200|307|308' || {
  echo "Login page check failed"
  exit 1
}
echo

echo "== 4. Anonymous /api/history safety =="
history_json="$(curl -sS "${APP_URL}/api/history")"
echo "${history_json}" | sed -n '1,20p'
printf '%s' "${history_json}" | grep -Eq '"status":"(unauthenticated|unavailable|available|error)"' || {
  echo "History route did not return a safe known payload"
  exit 1
}
echo

echo "== 5. Generation API safety =="
prd_response="$(curl -sS -X POST "${APP_URL}/api/prd/generate" \
  -H 'content-type: application/json' \
  --data '{"rawIdea":"测试一个面向独立开发者的 Web SaaS 工具","platform":"web","audienceLevel":"opc","monetization":true,"outputStyle":"professional"}')"
echo "${prd_response}" | sed -n '1,20p'
printf '%s' "${prd_response}" | grep -Eq '"success":(true|false)' || {
  echo "PRD generation route did not return ApiResponse JSON"
  exit 1
}
echo

echo "== 6. Manual follow-up required =="
echo "1. From /history, initiate login and verify magic-link callback returns to /history."
echo "2. Run one PRD, one Debug, one Checklist in the browser."
echo "3. Confirm PostHog receives landing_view, click_primary_cta, start_*, success_*."
echo "4. Confirm Sentry receives one controlled error event."
echo "5. Run scripts/staging/verify-auth-history-isolation.template.sh for Account A / B checks."
