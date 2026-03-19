import { createLlmGateway } from "@/lib/llm/client";
import { debugResponseSchema } from "@/lib/llm/response-schemas";
import type { LlmGateway } from "@/lib/llm/types";
import {
  buildGenerationDebugDetailsFromLlmResult,
  getGenerationFailureCategory,
  getLlmUserFacingMessage
} from "@/lib/llm/user-messages";
import { captureServerMessage } from "@/lib/monitoring/sentry";
import { UserFacingError } from "@/lib/errors/user-facing";
import { debugOutputSchema } from "@/lib/validators/debug";
import { buildDebugPrompt } from "@/prompts/debug";
import type { GenerationDebugDetails } from "@/types/api";
import type { DebugInput, DebugOutput } from "@/types/debug";

type AnalyzeDebugDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export type DetailedDebugAnalysisResult = {
  data: DebugOutput;
  debug: GenerationDebugDetails;
};

export async function analyzeDebugWithLlm(
  input: DebugInput,
  deps: AnalyzeDebugDeps = {}
): Promise<DebugOutput> {
  return (await analyzeDebugWithLlmDetailed(input, deps)).data;
}

export async function analyzeDebugWithLlmDetailed(
  input: DebugInput,
  deps: AnalyzeDebugDeps = {}
): Promise<DetailedDebugAnalysisResult> {
  const gateway = deps.gateway ?? createLlmGateway();
  const prompt = buildDebugPrompt(input);

  const result = await gateway.generateObject({
    task: "debug",
    schema: debugOutputSchema,
    prompt,
    responseSchema: debugResponseSchema,
    temperature: 0.1,
    maxTransportAttempts: 2,
    maxSchemaAttempts: 3
  });

  if (result.status !== "success") {
    await captureServerMessage("llm.debug_failed", "Debug analysis failed", {
      code: result.code,
      provider: result.provider,
      attempts: result.attempts
    });
    const category = getGenerationFailureCategory(result.code);
    const status =
      category === "timeout" ? 504 : category === "unavailable" ? 503 : 502;

    throw new UserFacingError(getLlmUserFacingMessage("debug", result.code), {
      code: category,
      status,
      debugDetails: buildGenerationDebugDetailsFromLlmResult(result)
    });
  }

  return {
    data: result.data,
    debug: buildGenerationDebugDetailsFromLlmResult(result)
  };
}
