export const PROJECT_TYPES = [
  "saas-web",
  "tool-site",
  "wechat-miniapp",
  "mini-game",
  "landing-page"
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type ChecklistInput = {
  projectType: ProjectType;
  hasAuth: boolean;
  hasPayment: boolean;
  hasAI: boolean;
  hasDatabase: boolean;
};

export type StackRecommendation = {
  layer: string;
  recommendation: string;
  reason: string;
};

export type ModuleBoundary = {
  module: string;
  responsibility: string;
  interfaces: string[];
};

export type TodoItem = {
  id: string;
  title: string;
  description: string;
};

export type RiskWarning = {
  title: string;
  description: string;
  severity: "watch" | "important" | "critical";
};

export type ChecklistOutput = {
  recommendedStack: StackRecommendation[];
  folderStructure: string;
  moduleBoundaries: ModuleBoundary[];
  devChecklist: TodoItem[];
  launchChecklist: TodoItem[];
  riskWarnings: RiskWarning[];
};
