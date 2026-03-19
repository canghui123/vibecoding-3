import assert from "node:assert/strict";
import test from "node:test";

import { getPostHogEnvironment } from "@/lib/analytics/env";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("posthog env reports unavailable safely when analytics keys are missing", () => {
  delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
  delete process.env.NEXT_PUBLIC_POSTHOG_PROXY_PATH;

  const env = getPostHogEnvironment();

  assert.equal(env.status, "unavailable");
  assert.equal(env.mode, "direct");
  assert.equal(env.host, "https://us.i.posthog.com");
  assert.deepEqual(env.missing, ["key"]);
});
