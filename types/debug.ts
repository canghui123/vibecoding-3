export const DEBUG_SCENARIOS = ["local", "build", "deploy", "database", "api"] as const;
export const DEBUG_SEVERITIES = ["low", "medium", "high", "critical"] as const;

export type DebugScenario = (typeof DEBUG_SCENARIOS)[number];
export type DebugSeverity = (typeof DEBUG_SEVERITIES)[number];

export type DebugInput = {
  errorText: string;
  scenario: DebugScenario;
  whatChanged: string;
  stack?: string;
};

export type DebugOutput = {
  severity: DebugSeverity;
  plainExplanation: string;
  probableCauses: string[];
  triageSteps: string[];
  fixPrompt: string;
  rollbackAdvice: string;
  doNotTouch: string[];
};
