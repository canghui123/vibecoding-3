import {
  analyzeDebugWithLlm,
  analyzeDebugWithLlmDetailed,
  type DetailedDebugAnalysisResult
} from "@/lib/llm/services/analyze-debug";
import type { LlmGateway } from "@/lib/llm/types";
import type { DebugInput, DebugOutput } from "@/types/debug";

type AnalyzeDebugDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export async function analyzeDebugInput(
  input: DebugInput,
  deps: AnalyzeDebugDeps = {}
): Promise<DebugOutput> {
  return analyzeDebugWithLlm(input, deps);
}

export async function analyzeDebugInputDetailed(
  input: DebugInput,
  deps: AnalyzeDebugDeps = {}
): Promise<DetailedDebugAnalysisResult> {
  return analyzeDebugWithLlmDetailed(input, deps);
}
