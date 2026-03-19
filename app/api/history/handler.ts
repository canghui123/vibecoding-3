import { successResponse } from "@/lib/server/api";
import { captureServerException } from "@/lib/monitoring/sentry";
import { getHistoryListResponse } from "@/lib/services/history-service";
import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import type { GenerationsRepository } from "@/lib/supabase/types";
import type { SessionState } from "@/types/auth";
import type { HistoryListResponse } from "@/types/history";

type HistoryListRouteDeps = {
  repository?: Pick<GenerationsRepository, "listGenerationHistory">;
  sessionState?: SessionState;
};

export async function handleHistoryListRequest(
  deps: HistoryListRouteDeps = {}
) {
  try {
    const payload = await getHistoryListResponse({
      repository: deps.repository ?? createGenerationsRepository(),
      sessionState: deps.sessionState
    });

    return successResponse<HistoryListResponse>(payload);
  } catch (error) {
    await captureServerException("history.list.route", error, {
      route: "/api/history"
    });

    return successResponse<HistoryListResponse>({
      status: "error",
      items: []
    });
  }
}
