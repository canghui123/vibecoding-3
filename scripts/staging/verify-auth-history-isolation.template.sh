#!/usr/bin/env bash
set -euo pipefail

# Manual staging verification template for auth callback + private history isolation.
# This app uses email magic-link auth, so the authenticated parts are intentionally manual.
# Do not store exported cookies, tokens, or magic-link URLs in this file.

APP_URL="${APP_URL:-https://staging.example.com}"

echo "== Anonymous baseline =="
curl -sS "${APP_URL}/api/history" | sed -n '1,80p'
echo "Expectation: safe unauthenticated or unavailable payload."
echo

echo "== Account A =="
echo "1. Visit ${APP_URL}/history"
echo "2. Click login and complete magic link for Account A"
echo "3. Generate one PRD, one Debug, one Checklist"
echo "4. Confirm Account A sees only its own records in /history"
echo "5. Open each detail drawer and confirm payloads load"
echo

echo "== Account B =="
echo "6. Sign out and repeat login with Account B"
echo "7. Confirm Account B does not see Account A history"
echo "8. Try opening an Account A detail URL or drawer context while logged in as Account B"
echo "9. Expect safe not_found behavior, never raw permission details"
echo

echo "== Callback checks =="
echo "10. Start login from /history and confirm the redirect returns to /history"
echo "11. If the callback fails, check NEXT_PUBLIC_APP_URL and Supabase Auth > URL Configuration"
