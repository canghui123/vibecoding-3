"use client";

import type { ReactNode } from "react";
import { Suspense, useEffect } from "react";

import { initializePostHog } from "@/lib/analytics/posthog";
import { LoginSuccessTracker } from "@/components/providers/login-success-tracker";

export function AnalyticsProvider({
  children
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    initializePostHog();
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <LoginSuccessTracker />
      </Suspense>
      {children}
    </>
  );
}
