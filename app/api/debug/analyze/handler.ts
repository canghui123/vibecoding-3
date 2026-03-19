import { executeDebugAnalysisForCurrentUserDetailed } from "@/lib/services/generation-request-service";
import {
  getUserFacingErrorDebugDetails,
  getUserFacingErrorCode,
  getUserFacingErrorMessage,
  getUserFacingErrorStatus
} from "@/lib/errors/user-facing";
import { errorResponse, successResponse } from "@/lib/server/api";
import { captureServerException } from "@/lib/monitoring/sentry";
import { createGenerationDebugMeta, isGenerationFailureCategory } from "@/types/api";
import type { DebugInput, DebugOutput } from "@/types/debug";
import type { GenerationExecutionResult } from "@/lib/services/generation-workflows";

type DebugAnalyzeHandlerDeps = {
  executor?: (input: DebugInput) => Promise<DebugOutput>;
  executorDetailed?: (input: DebugInput) => Promise<GenerationExecutionResult<DebugOutput>>;
};

export async function handleDebugAnalyzeRequest(
  input: DebugInput,
  deps: DebugAnalyzeHandlerDeps = {}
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
        : await executeDebugAnalysisForCurrentUserDetailed(input);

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

    await captureServerException("debug.analyze", error, {
      route: "/api/debug/analyze",
      errorCategory
    });

    return errorResponse(
      getUserFacingErrorMessage(error, "报错分析暂时不可用，请稍后再试。"),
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
