import { generateChecklistWithLlm } from "@/lib/llm/services/generate-checklist";
import type { LlmGateway } from "@/lib/llm/types";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";

type GenerateChecklistDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export async function generateArchitectureChecklist(
  input: ChecklistInput,
  deps: GenerateChecklistDeps = {}
): Promise<ChecklistOutput> {
  return generateChecklistWithLlm(input, deps);
}
