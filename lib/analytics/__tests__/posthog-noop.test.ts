import assert from "node:assert/strict";
import test from "node:test";

import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent, initializePostHog } from "@/lib/analytics/posthog";

const originalEnv = { ...process.env };

test.afterEach(() => {
  process.env = { ...originalEnv };
});

test("posthog client stays a safe no-op when analytics env is missing", () => {
  delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
  delete process.env.NEXT_PUBLIC_POSTHOG_PROXY_PATH;

  assert.doesNotThrow(() => {
    initializePostHog();
    captureBrowserEvent(analyticsEvents.landingView, {
      placement: "landing"
    });
  });
});
