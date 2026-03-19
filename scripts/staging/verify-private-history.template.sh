#!/usr/bin/env bash
set -euo pipefail

# Manual staging verification template for private history under RLS.
# This file is intentionally conservative:
# - anonymous checks can be run directly
# - authenticated checks are listed as explicit manual steps because this app uses magic link auth
# - do not place real secrets or exported cookies in this file

APP_URL="${APP_URL:-https://staging.example.com}"

echo "== Anonymous history check =="
curl -sS "${APP_URL}/api/history" | sed -n '1,120p'
echo
echo "Expectation: success payload with status=unauthenticated or unavailable, never another user's data."
echo
echo "== Manual authenticated checks =="
echo "1. Open ${APP_URL}/history in a browser."
echo "2. Click login and complete magic link for Account A."
echo "3. Generate one PRD, one Debug, one Checklist."
echo "4. Confirm Account A can see only its own records in /history."
echo "5. Log out, then log in as Account B."
echo "6. Confirm Account B cannot see Account A records."
echo "7. Try opening an Account A detail record while logged in as Account B."
echo "8. Expect a safe not_found/empty result, not a raw permission error."
