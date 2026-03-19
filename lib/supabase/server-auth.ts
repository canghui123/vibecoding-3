import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

import { getSupabaseEnv } from "@/lib/supabase/env";
import type {
  AuthenticatedUserContext,
  GenerationPersistenceContext,
  HistoryQueryScope,
  SessionState
} from "@/types/auth";

type ServerAuthLike = Pick<SupabaseClient, "auth">;

type CookieLike = {
  getAll: () => Array<{ name: string; value: string }>;
  set?: (
    name: string,
    value: string,
    options?: Record<string, unknown>
  ) => void;
};

type GetAuthenticatedUserContextOptions = {
  client?: ServerAuthLike | null;
};

function mapUser(user: User): AuthenticatedUserContext {
  return {
    userId: user.id,
    email: user.email ?? null,
    workspaceId: null
  };
}

function createCookieAdapter(cookieStore: CookieLike) {
  return {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
      if (!cookieStore.set) {
        return;
      }

      for (const cookie of cookiesToSet) {
        try {
          cookieStore.set(cookie.name, cookie.value, cookie.options);
        } catch {
          // Server Components may expose a read-only cookie store.
        }
      }
    }
  };
}

export async function createSupabaseServerAuthClient() {
  const env = getSupabaseEnv();

  if (env.status !== "available" || !env.url || !env.publishableKey) {
    return null;
  }

  const cookieStore = await cookies();
  const { url, publishableKey } = env;

  return createServerClient(url, publishableKey, {
    cookies: createCookieAdapter(cookieStore),
    auth: {
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

export function createSupabaseRouteHandlerAuthClient(
  request: NextRequest,
  response: NextResponse
) {
  const env = getSupabaseEnv();

  if (env.status !== "available" || !env.url || !env.publishableKey) {
    return null;
  }

  const { url, publishableKey } = env;

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll().map((cookie) => ({
          name: cookie.name,
          value: cookie.value
        }));
      },
      setAll(cookiesToSet) {
        for (const cookie of cookiesToSet) {
          request.cookies.set(cookie.name, cookie.value);
          response.cookies.set(cookie.name, cookie.value, cookie.options);
        }
      }
    },
    auth: {
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

export async function getAuthenticatedUserContext(
  options: GetAuthenticatedUserContextOptions = {}
): Promise<SessionState> {
  const client = options.client ?? (await createSupabaseServerAuthClient());

  if (!client) {
    return {
      status: "unavailable",
      user: null
    };
  }

  try {
    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {
      return {
        status: "anonymous",
        user: null
      };
    }

    return {
      status: "authenticated",
      user: mapUser(data.user)
    };
  } catch {
    return {
      status: "anonymous",
      user: null
    };
  }
}

export function createGenerationPersistenceContext(
  sessionState: SessionState
): GenerationPersistenceContext {
  if (sessionState.status !== "authenticated") {
    return {
      mode: sessionState.status,
      userId: null,
      workspaceId: null
    };
  }

  return {
    mode: "authenticated",
    userId: sessionState.user.userId,
    workspaceId: sessionState.user.workspaceId
  };
}

export function createHistoryQueryScope(sessionState: SessionState): HistoryQueryScope {
  if (sessionState.status !== "authenticated") {
    return {
      status: sessionState.status,
      userId: null,
      workspaceId: null
    };
  }

  return {
    status: "authenticated",
    userId: sessionState.user.userId,
    workspaceId: sessionState.user.workspaceId
  };
}
