"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseBrowserAuthReadiness, getSupabaseBrowserEnv } from "@/lib/supabase/env";

let browserClient: SupabaseClient | null | undefined;

export function createSupabaseBrowserClient() {
  if (typeof window === "undefined") {
    return null;
  }

  if (browserClient !== undefined) {
    return browserClient;
  }

  const readiness = getSupabaseBrowserAuthReadiness();
  const env = getSupabaseBrowserEnv();

  if (!readiness.browserAuthReady || env.status !== "available" || !env.url || !env.publishableKey) {
    browserClient = null;
    return browserClient;
  }

  const { url, publishableKey } = env;
  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
