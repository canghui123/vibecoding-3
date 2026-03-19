import { captureServerMessage } from "@/lib/monitoring/sentry";
import { logServerWarning } from "@/lib/supabase/errors";
import { mapPersistedDetailToHistoryDetail } from "@/lib/supabase/mappers/generations";
import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import {
  createHistoryQueryScope,
  createSupabaseServerAuthClient,
  getAuthenticatedUserContext
} from "@/lib/supabase/server-auth";
import type { GenerationsRepository } from "@/lib/supabase/types";
import type { SessionState } from "@/types/auth";
import type { HistoryDetailResponse, HistoryListResponse } from "@/types/history";

type HistoryListServiceDeps = {
  repository?: Pick<GenerationsRepository, "listGenerationHistory">;
  sessionState?: SessionState;
};

type HistoryDetailServiceDeps = {
  repository?: Pick<GenerationsRepository, "getGenerationById">;
  sessionState?: SessionState;
};

export async function getHistoryListResponse(
  deps: HistoryListServiceDeps = {}
): Promise<HistoryListResponse> {
  const authClient = deps.repository ? null : await createSupabaseServerAuthClient();
  const repository =
    deps.repository ??
    createGenerationsRepository({
      // History reads should follow the authenticated session path so RLS remains the final guardrail.
      publicClient: authClient,
      adminClient: null
    });
  const sessionState = deps.sessionState ?? (await getAuthenticatedUserContext({ client: authClient }));
  const scope = createHistoryQueryScope(sessionState);

  if (scope.status !== "authenticated") {
    return {
      status: scope.status === "unavailable" ? "unavailable" : "unauthenticated",
      items: []
    };
  }

  const result = await repository.listGenerationHistory({
    userId: scope.userId,
    workspaceId: scope.workspaceId
  });

  if (result.status === "success") {
    return {
      status: "available",
      items: result.data
    };
  }

  if (result.status === "unavailable") {
    return {
      status: "unavailable",
      items: []
    };
  }

  logServerWarning("history.query", {
    code: result.code,
    reason: result.message
  });
  await captureServerMessage("history.query_failed", "History list query failed", {
    code: result.code
  });

  return {
    status: "error",
    items: []
  };
}

export async function getHistoryDetailResponse(
  id: string,
  deps: HistoryDetailServiceDeps = {}
): Promise<HistoryDetailResponse> {
  const authClient = deps.repository ? null : await createSupabaseServerAuthClient();
  const repository =
    deps.repository ??
    createGenerationsRepository({
      // Detail reads should not silently fall back to a privileged client.
      publicClient: authClient,
      adminClient: null
    });
  const sessionState = deps.sessionState ?? (await getAuthenticatedUserContext({ client: authClient }));
  const scope = createHistoryQueryScope(sessionState);

  if (scope.status !== "authenticated") {
    return {
      status: scope.status === "unavailable" ? "unavailable" : "unauthenticated",
      item: null
    };
  }

  const result = await repository.getGenerationById(id, {
    userId: scope.userId,
    workspaceId: scope.workspaceId
  });

  if (result.status === "success") {
    return {
      status: "success",
      item: mapPersistedDetailToHistoryDetail(result.data)
    };
  }

  if (result.status === "unavailable") {
    return {
      status: "unavailable",
      item: null
    };
  }

  if (result.status === "not_found") {
    return {
      status: "not_found",
      item: null
    };
  }

  logServerWarning("history.detail", {
    id,
    code: result.code,
    reason: result.message
  });
  await captureServerMessage("history.detail_failed", "History detail query failed", {
    id,
    code: result.code
  });

  return {
    status: "error",
    item: null
  };
}
