import {
  generatePrdWithLlm,
  generatePrdWithLlmDetailed,
  type DetailedPrdGenerationResult
} from "@/lib/llm/services/generate-prd";
import type { LlmGateway } from "@/lib/llm/types";
import type { PrdInput, PrdOutput } from "@/types/prd";

type GeneratePrdDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export async function generatePrdFromIdea(
  input: PrdInput,
  deps: GeneratePrdDeps = {}
): Promise<PrdOutput> {
  return generatePrdWithLlm(input, deps);
}

export async function generatePrdFromIdeaDetailed(
  input: PrdInput,
  deps: GeneratePrdDeps = {}
): Promise<DetailedPrdGenerationResult> {
  return generatePrdWithLlmDetailed(input, deps);
}
