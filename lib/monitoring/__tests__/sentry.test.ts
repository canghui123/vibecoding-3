import assert from "node:assert/strict";
import test from "node:test";

import { captureServerMessage, isSentryConfigured, sanitizeMonitoringContext } from "@/lib/monitoring/sentry";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("monitoring sanitizer redacts secrets, prompts, and auth material", () => {
  const sanitized = sanitizeMonitoringContext({
    apiKey: "sk-secret",
    prompt: "full prompt should not be sent",
    nested: {
      authorization: "Bearer token",
      detail: "safe detail"
    },
    plain: "ok"
  });

  assert.equal(sanitized.apiKey, "[redacted]");
  assert.equal(sanitized.prompt, "[redacted]");
  assert.deepEqual(sanitized.nested, {
    authorization: "[redacted]",
    detail: "safe detail"
  });
  assert.equal(sanitized.plain, "ok");
});

test("monitoring helpers become a safe no-op when Sentry env is missing", async () => {
  delete process.env.SENTRY_DSN;
  delete process.env.NEXT_PUBLIC_SENTRY_DSN;

  assert.equal(isSentryConfigured(), false);
  await assert.doesNotReject(async () => {
    await captureServerMessage("test.scope", "safe no-op");
  });
});
