import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "@/lib/supabase/env";

type AnySupabaseClient = SupabaseClient;

function createBaseClient(key: string): AnySupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env.url) {
    return null;
  }

  return createClient(env.url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      headers: {
        "X-Client-Info": "vibe-coding-guard-server"
      }
    }
  });
}

export function createSupabaseServerClient(): AnySupabaseClient | null {
  const env = getSupabaseEnv();

  if (env.status === "unavailable" || !env.publishableKey) {
    return null;
  }

  return createBaseClient(env.publishableKey);
}

export function createSupabaseAdminClient(): AnySupabaseClient | null {
  const env = getSupabaseEnv();

  if (env.status === "unavailable" || !env.serviceRoleKey) {
    return null;
  }

  // Reserved for trusted server-side administration only. Do not use as a default user-history path.
  return createBaseClient(env.serviceRoleKey);
}
