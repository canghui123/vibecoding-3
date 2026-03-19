"use client";

import { useEffect } from "react";

import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";

export function LandingAnalytics() {
  useEffect(() => {
    captureBrowserEvent(analyticsEvents.landingView, {
      page: "landing"
    });
  }, []);

  return null;
}
