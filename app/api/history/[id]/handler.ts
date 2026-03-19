import { successResponse } from "@/lib/server/api";
import { captureServerException } from "@/lib/monitoring/sentry";
import { getHistoryDetailResponse } from "@/lib/services/history-service";
import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import type { GenerationsRepository } from "@/lib/supabase/types";
import type { SessionState } from "@/types/auth";
import type { HistoryDetailResponse } from "@/types/history";

type DetailRouteDeps = {
  repository?: Pick<GenerationsRepository, "getGenerationById">;
  sessionState?: SessionState;
};

export async function handleHistoryDetailRequest(
  id: string,
  deps: DetailRouteDeps = {}
) {
  try {
    const payload = await getHistoryDetailResponse(id, {
      repository: deps.repository ?? createGenerationsRepository(),
      sessionState: deps.sessionState
    });

    return successResponse<HistoryDetailResponse>(payload);
  } catch (error) {
    await captureServerException("history.detail.route", error, {
      route: "/api/history/[id]",
      id
    });

    return successResponse<HistoryDetailResponse>({
      status: "error",
      item: null
    });
  }
}
