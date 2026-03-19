import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  buildAuthConfirmRedirectUrl,
  buildLoginRedirectUrl,
  buildPostAuthSuccessPath,
  getSafeNextPath
} from "@/lib/auth/redirects";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("getSafeNextPath keeps valid in-app paths and rejects unsafe redirects", () => {
  assert.equal(getSafeNextPath("/history"), "/history");
  assert.equal(getSafeNextPath("/login?next=/history"), "/login?next=/history");
  assert.equal(getSafeNextPath("https://evil.example"), "/history");
  assert.equal(getSafeNextPath("//evil.example"), "/history");
  assert.equal(getSafeNextPath(undefined), "/history");
});

test("buildLoginRedirectUrl preserves the next parameter for retry flows", () => {
  const url = buildLoginRedirectUrl("https://app.example.com/auth/confirm", "error", "/history");

  assert.equal(url.pathname, "/login");
  assert.equal(url.searchParams.get("status"), "error");
  assert.equal(url.searchParams.get("next"), "/history");
});

test("buildPostAuthSuccessPath appends a safe auth success marker", () => {
  assert.equal(buildPostAuthSuccessPath("/history"), "/history?auth=success");
  assert.equal(buildPostAuthSuccessPath("/history?tab=all"), "/history?tab=all&auth=success");
});

test("buildAuthConfirmRedirectUrl prefers the configured app url and sanitizes unsafe next values", () => {
  process.env.NEXT_PUBLIC_APP_URL = "https://staging.example.com";

  assert.equal(
    buildAuthConfirmRedirectUrl("https://evil.example", "http://localhost:3000"),
    "https://staging.example.com/auth/confirm?next=%2Fhistory"
  );

  assert.equal(
    buildAuthConfirmRedirectUrl("/history?tab=mine", "http://localhost:3000"),
    "https://staging.example.com/auth/confirm?next=%2Fhistory%3Ftab%3Dmine"
  );
});

test("formal RLS migration contains the required policies", () => {
  const sql = readFileSync(
    join(process.cwd(), "supabase/sql/003_generations_rls_enable.sql"),
    "utf8"
  );

  assert.match(sql, /alter table public\.generations enable row level security;/i);
  assert.match(sql, /create policy "generations_select_own_rows"/i);
  assert.match(sql, /create policy "generations_insert_own_rows"/i);
  assert.match(sql, /create policy "generations_update_own_rows"/i);
  assert.match(sql, /create policy "generations_delete_own_rows"/i);
});
