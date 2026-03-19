import { z } from "zod";

import { PROJECT_TYPES } from "@/types/checklist";

export const checklistInputSchema = z.object({
  projectType: z.enum(PROJECT_TYPES),
  hasAuth: z.boolean(),
  hasPayment: z.boolean(),
  hasAI: z.boolean(),
  hasDatabase: z.boolean()
});

export const stackRecommendationSchema = z.object({
  layer: z.string().min(1),
  recommendation: z.string().min(1),
  reason: z.string().min(1)
});

export const moduleBoundarySchema = z.object({
  module: z.string().min(1),
  responsibility: z.string().min(1),
  interfaces: z.array(z.string().min(1)).min(1)
});

export const todoItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1)
});

export const riskWarningSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(["watch", "important", "critical"])
});

export const checklistOutputSchema = z.object({
  recommendedStack: z.array(stackRecommendationSchema).min(1),
  folderStructure: z.string().min(1),
  moduleBoundaries: z.array(moduleBoundarySchema).min(1),
  devChecklist: z.array(todoItemSchema).min(1),
  launchChecklist: z.array(todoItemSchema).min(1),
  riskWarnings: z.array(riskWarningSchema).min(1)
});

export type ChecklistInputSchema = z.infer<typeof checklistInputSchema>;
export type ChecklistOutputSchema = z.infer<typeof checklistOutputSchema>;
