import { createLlmGateway } from "@/lib/llm/client";
import { prdResponseSchema } from "@/lib/llm/response-schemas";
import type { LlmGateway } from "@/lib/llm/types";
import {
  buildGenerationDebugDetailsFromLlmResult,
  getGenerationFailureCategory,
  getLlmUserFacingMessage
} from "@/lib/llm/user-messages";
import { captureServerMessage } from "@/lib/monitoring/sentry";
import { UserFacingError } from "@/lib/errors/user-facing";
import { prdOutputSchema } from "@/lib/validators/prd";
import { buildPrdPrompt } from "@/prompts/prd";
import type { GenerationDebugDetails } from "@/types/api";
import type { PrdInput, PrdOutput } from "@/types/prd";

type GeneratePrdDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export type DetailedPrdGenerationResult = {
  data: PrdOutput;
  debug: GenerationDebugDetails;
};

export async function generatePrdWithLlm(
  input: PrdInput,
  deps: GeneratePrdDeps = {}
): Promise<PrdOutput> {
  return (await generatePrdWithLlmDetailed(input, deps)).data;
}

export async function generatePrdWithLlmDetailed(
  input: PrdInput,
  deps: GeneratePrdDeps = {}
): Promise<DetailedPrdGenerationResult> {
  const gateway = deps.gateway ?? createLlmGateway();
  const prompt = buildPrdPrompt(input);

  const result = await gateway.generateObject({
    task: "prd",
    schema: prdOutputSchema,
    prompt,
    responseSchema: prdResponseSchema,
    temperature: 0.1,
    maxTransportAttempts: 2,
    maxSchemaAttempts: 3
  });

  if (result.status !== "success") {
    await captureServerMessage("llm.prd_failed", "PRD generation failed", {
      code: result.code,
      provider: result.provider,
      attempts: result.attempts
    });
    const category = getGenerationFailureCategory(result.code);
    const status =
      category === "timeout" ? 504 : category === "unavailable" ? 503 : 502;

    throw new UserFacingError(getLlmUserFacingMessage("prd", result.code), {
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
