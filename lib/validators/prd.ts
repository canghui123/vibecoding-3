import { z } from "zod";

import { AUDIENCE_LEVELS, OUTPUT_STYLES, PRD_PLATFORMS } from "@/types/prd";

export const prdInputSchema = z.object({
  rawIdea: z.string().min(12, "请先把产品想法写得更具体一些"),
  platform: z.enum(PRD_PLATFORMS),
  audienceLevel: z.enum(AUDIENCE_LEVELS),
  monetization: z.boolean(),
  outputStyle: z.enum(OUTPUT_STYLES)
});

export const prdPersonaSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  goals: z.array(z.string().min(1)).min(1),
  frustrations: z.array(z.string().min(1)).min(1)
});

export const prdFeatureSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  priority: z.enum(["P0", "P1", "P2"])
});

export const prdPageSchema = z.object({
  name: z.string().min(1),
  purpose: z.string().min(1),
  keyModules: z.array(z.string().min(1)).min(1)
});

export const prdDataModelSchema = z.object({
  name: z.string().min(1),
  fields: z.array(z.string().min(1)).min(1),
  notes: z.string().min(1)
});

export const prdUserFlowSchema = z.object({
  title: z.string().min(1),
  steps: z.array(z.string().min(1)).min(1)
});

export const prdImplementationPhaseSchema = z.object({
  phase: z.string().min(1),
  objective: z.string().min(1),
  deliverables: z.array(z.string().min(1)).min(1)
});

export const prdOutputSchema = z.object({
  summary: z.string().min(1),
  userPersona: z.array(prdPersonaSchema).min(1),
  features: z.array(prdFeatureSchema).min(1),
  pages: z.array(prdPageSchema).min(1),
  dataModels: z.array(prdDataModelSchema).min(1),
  userFlows: z.array(prdUserFlowSchema).min(1),
  acceptanceCriteria: z.array(z.string().min(1)).min(1),
  codexPrompt: z.string().min(1),
  implementationPlan: z.array(prdImplementationPhaseSchema).min(1)
});

export type PrdInputSchema = z.infer<typeof prdInputSchema>;
export type PrdOutputSchema = z.infer<typeof prdOutputSchema>;
