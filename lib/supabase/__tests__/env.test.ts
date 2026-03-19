import assert from "node:assert/strict";
import test from "node:test";

import {
  getSupabaseBrowserAuthReadiness,
  getSupabaseBrowserEnv,
  getSupabaseEnv,
  getSupabaseEnvironmentReport,
  isSupabaseConfigured
} from "@/lib/supabase/env";

const envKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_APP_URL",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "APP_URL",
  "SUPABASE_SECRET_KEY"
] as const;

async function withClearedSupabaseEnv(run: () => void | Promise<void>) {
  const previous = new Map<string, string | undefined>();
  for (const key of envKeys) {
    previous.set(key, process.env[key]);
    delete process.env[key];
  }

  try {
    await run();
  } finally {
    for (const key of envKeys) {
      const value = previous.get(key);
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

test("isSupabaseConfigured returns false when required env is missing", async () => {
  await withClearedSupabaseEnv(() => {
    const env = getSupabaseEnv();

    assert.equal(isSupabaseConfigured(), false);
    assert.equal(env.status, "unavailable");
    assert.equal(env.url, null);
    assert.equal(env.publishableKey, null);
    assert.ok(env.missing.length >= 2);
  });
});

test("environment report marks service role as optional for normal auth and history flows", async () => {
  await withClearedSupabaseEnv(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.NEXT_PUBLIC_APP_URL = "https://staging.example.com";

    const report = getSupabaseEnvironmentReport();

    assert.equal(report.publicAuth.status, "ready");
    assert.equal(report.privateHistory.status, "ready");
    assert.equal(report.trustedServerOperations.status, "limited");
    assert.equal(report.appUrl.status, "provided");
    assert.equal(report.appUrl.value, "https://staging.example.com");
    assert.equal(report.diagnostics.browserAuthReady, true);
  });
});

test("browser env accepts NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as a public auth key alias", async () => {
  await withClearedSupabaseEnv(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "publishable-key";

    const env = getSupabaseBrowserEnv();

    assert.equal(env.status, "available");
    assert.equal(env.keySource, "publishable");
    assert.equal(env.diagnostics.supabaseUrlPresent, true);
    assert.equal(env.diagnostics.supabaseAnonKeyPresent, false);
    assert.equal(env.diagnostics.supabasePublishableKeyPresent, true);
    assert.equal(env.diagnostics.browserAuthReady, true);
  });
});

test("browser auth readiness is true when url and either public key are present", async () => {
  await withClearedSupabaseEnv(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const readiness = getSupabaseBrowserAuthReadiness();

    assert.equal(readiness.supabaseUrlPresent, true);
    assert.equal(readiness.supabaseAnonKeyPresent, true);
    assert.equal(readiness.supabasePublishableKeyPresent, false);
    assert.equal(readiness.browserAuthReady, true);
  });
});
