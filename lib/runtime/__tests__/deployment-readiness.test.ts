import assert from "node:assert/strict";
import test from "node:test";

import { getDeploymentReadinessReport, isOpsPageEnabled } from "@/lib/runtime/deployment-readiness";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("deployment readiness report distinguishes available and unavailable subsystems", () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  process.env.NEXT_PUBLIC_APP_URL = "https://staging.example.com";
  process.env.NEXT_PUBLIC_CANONICAL_URL = "https://www.example.com";
  process.env.LLM_BASE_URL = "https://llm.example.com/v1";
  process.env.LLM_API_KEY = "sk-secret";
  process.env.LLM_MODEL = "gpt-test";
  process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://us.i.posthog.com";
  process.env.NEXT_PUBLIC_POSTHOG_PROXY_PATH = "/ingest";
  process.env.NEXT_PUBLIC_SENTRY_DSN = "https://dsn.example/123";

  const report = getDeploymentReadinessReport();

  assert.equal(report.auth.status, "ready");
  assert.equal(report.llm.status, "ready");
  assert.equal(report.analytics.status, "ready");
  assert.equal(report.analytics.mode, "proxy");
  assert.equal(report.monitoring.status, "ready");
  assert.equal(report.urls.appUrl.status, "provided");
  assert.equal(report.urls.redirect.status, "ready");
  assert.equal(report.summary.status, "ready");
  assert.match(report.summary.recommendation, /Ready：可以继续执行真实 staging 联调/);
});

test("deployment readiness treats missing llm config as blocked", () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  process.env.NEXT_PUBLIC_APP_URL = "https://staging.example.com";

  delete process.env.LLM_BASE_URL;
  delete process.env.LLM_API_KEY;
  delete process.env.LLM_MODEL;
  delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  delete process.env.NEXT_PUBLIC_SENTRY_DSN;

  const report = getDeploymentReadinessReport();

  assert.equal(report.auth.status, "ready");
  assert.equal(report.history.status, "ready");
  assert.equal(report.llm.status, "unavailable");
  assert.equal(report.analytics.status, "limited");
  assert.equal(report.monitoring.status, "limited");
  assert.equal(report.summary.status, "blocked");
  assert.match(report.summary.headline, /LLM Gateway/);
  assert.match(report.summary.recommendation, /先补齐 LLM Gateway/);
});

test("deployment readiness allows staging to continue when only analytics and monitoring are missing", () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  process.env.NEXT_PUBLIC_APP_URL = "https://staging.example.com";
  process.env.LLM_BASE_URL = "https://llm.example.com/v1";
  process.env.LLM_API_KEY = "sk-secret";
  process.env.LLM_MODEL = "gpt-test";

  delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  delete process.env.NEXT_PUBLIC_SENTRY_DSN;

  const report = getDeploymentReadinessReport();

  assert.equal(report.llm.status, "ready");
  assert.equal(report.analytics.status, "limited");
  assert.equal(report.monitoring.status, "limited");
  assert.equal(report.summary.status, "degraded");
  assert.match(report.summary.recommendation, /再补 Analytics、Monitoring/);
});

test("ops page stays disabled in production unless explicitly enabled", () => {
  process.env.NODE_ENV = "production";
  delete process.env.ENABLE_OPS_PAGE;
  assert.equal(isOpsPageEnabled(), false);

  process.env.ENABLE_OPS_PAGE = "true";
  assert.equal(isOpsPageEnabled(), true);
});
