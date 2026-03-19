import { createLlmGateway } from "@/lib/llm/client";
import type { LlmGateway } from "@/lib/llm/types";
import {
  getGenerationFailureCategory,
  getLlmUserFacingMessage
} from "@/lib/llm/user-messages";
import { captureServerMessage } from "@/lib/monitoring/sentry";
import { UserFacingError } from "@/lib/errors/user-facing";
import { checklistOutputSchema } from "@/lib/validators/checklist";
import { buildChecklistPrompt } from "@/prompts/checklist";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";

type GenerateChecklistDeps = {
  gateway?: Pick<LlmGateway, "generateObject">;
};

export async function generateChecklistWithLlm(
  input: ChecklistInput,
  deps: GenerateChecklistDeps = {}
): Promise<ChecklistOutput> {
  const gateway = deps.gateway ?? createLlmGateway();
  const prompt = buildChecklistPrompt(input);

  const result = await gateway.generateObject({
    task: "checklist",
    schema: checklistOutputSchema,
    prompt
  });

  if (result.status !== "success") {
    await captureServerMessage("llm.checklist_failed", "Checklist generation failed", {
      code: result.code,
      provider: result.provider,
      attempts: result.attempts
    });
    const category = getGenerationFailureCategory(result.code);
    const status =
      category === "timeout" ? 504 : category === "unavailable" ? 503 : 502;

    throw new UserFacingError(getLlmUserFacingMessage("checklist", result.code), {
      code: category,
      status
    });
  }

  return result.data;
}
