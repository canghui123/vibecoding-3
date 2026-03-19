"use client";

import posthog from "posthog-js";

import {
  analyticsEvents,
  trackAnalyticsEvent,
  type AnalyticsEventName,
  type AnalyticsProperties
} from "@/lib/analytics/events";
import { getPostHogEnvironment } from "@/lib/analytics/env";

let didInitialize = false;

export function initializePostHog() {
  if (didInitialize || typeof window === "undefined") {
    return;
  }

  const env = getPostHogEnvironment();

  if (env.status !== "available") {
    return;
  }

  const key = env.key;

  if (!key) {
    return;
  }

  posthog.init(key, {
    api_host: env.apiHost,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    person_profiles: "identified_only"
  });

  didInitialize = true;
}

export function captureBrowserEvent(event: AnalyticsEventName, properties?: AnalyticsProperties) {
  if (!didInitialize) {
    return;
  }

  trackAnalyticsEvent(posthog, event, properties);
}

export { analyticsEvents };
