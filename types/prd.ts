export const PRD_PLATFORMS = ["web", "miniapp", "h5", "game"] as const;
export const AUDIENCE_LEVELS = ["beginner", "opc", "experienced"] as const;
export const OUTPUT_STYLES = ["lite", "professional", "codex"] as const;

export type PrdPlatform = (typeof PRD_PLATFORMS)[number];
export type AudienceLevel = (typeof AUDIENCE_LEVELS)[number];
export type OutputStyle = (typeof OUTPUT_STYLES)[number];

export type PrdInput = {
  rawIdea: string;
  platform: PrdPlatform;
  audienceLevel: AudienceLevel;
  monetization: boolean;
  outputStyle: OutputStyle;
};

export type PrdPersona = {
  name: string;
  description: string;
  goals: string[];
  frustrations: string[];
};

export type PrdFeature = {
  title: string;
  description: string;
  priority: "P0" | "P1" | "P2";
};

export type PrdPage = {
  name: string;
  purpose: string;
  keyModules: string[];
};

export type PrdDataModel = {
  name: string;
  fields: string[];
  notes: string;
};

export type PrdUserFlow = {
  title: string;
  steps: string[];
};

export type PrdImplementationPhase = {
  phase: string;
  objective: string;
  deliverables: string[];
};

export type PrdOutput = {
  summary: string;
  userPersona: PrdPersona[];
  features: PrdFeature[];
  pages: PrdPage[];
  dataModels: PrdDataModel[];
  userFlows: PrdUserFlow[];
  acceptanceCriteria: string[];
  codexPrompt: string;
  implementationPlan: PrdImplementationPhase[];
};
