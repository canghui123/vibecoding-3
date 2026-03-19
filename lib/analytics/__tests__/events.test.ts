import assert from "node:assert/strict";
import test from "node:test";

import { analyticsEvents, trackAnalyticsEvent } from "@/lib/analytics/events";

test("analytics events stay stable and helper forwards the capture payload", () => {
  const calls: Array<{ event: string; properties?: Record<string, unknown> }> = [];

  trackAnalyticsEvent(
    {
      capture: (event, properties) => {
        calls.push({ event, properties });
      }
    },
    analyticsEvents.clickPrimaryCta,
    {
      placement: "hero"
    }
  );

  assert.equal(analyticsEvents.landingView, "landing_view");
  assert.equal(analyticsEvents.loginSuccess, "login_success");
  assert.deepEqual(calls, [
    {
      event: "click_primary_cta",
      properties: {
        placement: "hero"
      }
    }
  ]);
});
