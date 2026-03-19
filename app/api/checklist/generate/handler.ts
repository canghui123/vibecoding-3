import { executeChecklistGenerationForCurrentUser } from "@/lib/services/generation-request-service";
import { getUserFacingErrorMessage } from "@/lib/errors/user-facing";
import { errorResponse, successResponse } from "@/lib/server/api";
import { captureServerException } from "@/lib/monitoring/sentry";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";

type ChecklistGenerateHandlerDeps = {
  executor?: (input: ChecklistInput) => Promise<ChecklistOutput>;
};

export async function handleChecklistGenerateRequest(
  input: ChecklistInput,
  deps: ChecklistGenerateHandlerDeps = {}
) {
  try {
    const result = await (deps.executor ?? executeChecklistGenerationForCurrentUser)(input);
    return successResponse(result);
  } catch (error) {
    await captureServerException("checklist.generate", error, {
      route: "/api/checklist/generate"
    });

    return errorResponse(getUserFacingErrorMessage(error, "架构清单生成暂时不可用，请稍后再试。"));
  }
}
