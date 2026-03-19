import { z } from "zod";

import { DEBUG_SCENARIOS, DEBUG_SEVERITIES } from "@/types/debug";

export const debugInputSchema = z.object({
  errorText: z.string().min(8, "请粘贴尽量完整的报错文本"),
  scenario: z.enum(DEBUG_SCENARIOS),
  whatChanged: z.string().min(4, "请补充你刚刚做了什么"),
  stack: z.string().optional()
});

export const debugOutputSchema = z.object({
  severity: z.enum(DEBUG_SEVERITIES),
  plainExplanation: z.string().min(1),
  probableCauses: z.array(z.string().min(1)).min(1),
  triageSteps: z.array(z.string().min(1)).min(1),
  fixPrompt: z.string().min(1),
  rollbackAdvice: z.string().min(1),
  doNotTouch: z.array(z.string().min(1)).min(1)
});

export type DebugInputSchema = z.infer<typeof debugInputSchema>;
export type DebugOutputSchema = z.infer<typeof debugOutputSchema>;
