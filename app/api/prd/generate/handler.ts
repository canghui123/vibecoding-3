import { executePrdGenerationForCurrentUserDetailed } from "@/lib/services/generation-request-service";
import {
  getUserFacingErrorDebugDetails,
  getUserFacingErrorCode,
  getUserFacingErrorMessage,
  getUserFacingErrorStatus
} from "@/lib/errors/user-facing";
import { errorResponse, successResponse } from "@/lib/server/api";
import { captureServerException } from "@/lib/monitoring/sentry";
import { createGenerationDebugMeta, isGenerationFailureCategory } from "@/types/api";
import type { PrdInput, PrdOutput } from "@/types/prd";
import type { GenerationExecutionResult } from "@/lib/services/generation-workflows";

type PrdGenerateHandlerDeps = {
  executor?: (input: PrdInput) => Promise<PrdOutput>;
  executorDetailed?: (input: PrdInput) => Promise<GenerationExecutionResult<PrdOutput>>;
};

export async function handlePrdGenerateRequest(
  input: PrdInput,
  deps: PrdGenerateHandlerDeps = {}
) {
  const requestId = crypto.randomUUID();

  try {
    const execution = deps.executorDetailed
      ? await deps.executorDetailed(input)
      : deps.executor
        ? {
            data: await deps.executor(input),
            persistence: "unknown" as const
          }
        : await executePrdGenerationForCurrentUserDetailed(input);

    return successResponse(execution.data, {
      debug: createGenerationDebugMeta({
        requestId,
        persisted: execution.persistence,
        ...execution.debug
      })
    });
  } catch (error) {
    const errorCode = getUserFacingErrorCode(error);
    const errorCategory = isGenerationFailureCategory(errorCode)
      ? errorCode
      : "unknown";
    const errorDebugDetails = getUserFacingErrorDebugDetails(error);

    await captureServerException("prd.generate", error, {
      route: "/api/prd/generate",
      errorCategory
    });

    return errorResponse(
      getUserFacingErrorMessage(error, "PRD 生成暂时不可用，请稍后再试。"),
      getUserFacingErrorStatus(error),
      undefined,
      errorCode,
      {
        debug: createGenerationDebugMeta({
          requestId,
          persisted: "not_attempted",
          errorCategory,
          ...errorDebugDetails
        })
      }
    );
  }
}
