"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { captureBrowserEvent } from "@/lib/analytics/posthog";
import { analyticsEvents } from "@/lib/analytics/events";

function buildCleanUrl(pathname: string, searchParams: URLSearchParams) {
  const cloned = new URLSearchParams(searchParams);
  cloned.delete("auth");
  const query = cloned.toString();

  return query ? `${pathname}?${query}` : pathname;
}

export function LoginSuccessTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const didTrackRef = useRef(false);

  useEffect(() => {
    if (searchParams.get("auth") !== "success" || didTrackRef.current) {
      return;
    }

    didTrackRef.current = true;
    captureBrowserEvent(analyticsEvents.loginSuccess, {
      path: pathname
    });

    window.history.replaceState(
      window.history.state,
      "",
      buildCleanUrl(pathname, new URLSearchParams(searchParams.toString()))
    );
  }, [pathname, searchParams]);

  return null;
}
