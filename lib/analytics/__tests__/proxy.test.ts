import assert from "node:assert/strict";
import test from "node:test";

import { getPostHogEnvironment } from "@/lib/analytics/env";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("posthog environment switches to proxy mode when a proxy path is configured", () => {
  process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://us.i.posthog.com";
  process.env.NEXT_PUBLIC_POSTHOG_PROXY_PATH = "/ingest";

  const env = getPostHogEnvironment();

  assert.equal(env.status, "available");
  assert.equal(env.mode, "proxy");
  assert.equal(env.apiHost, "/ingest");
  assert.equal(env.host, "https://us.i.posthog.com");
});
