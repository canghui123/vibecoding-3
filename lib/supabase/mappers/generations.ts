import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";
import type { DebugInput, DebugOutput } from "@/types/debug";
import type { HistoryDetail, HistoryItem, HistoryType } from "@/types/history";
import type { PrdInput, PrdOutput } from "@/types/prd";
import type {
  GenerationRow,
  PersistedGenerationDetail,
  SaveGenerationInput
} from "@/lib/supabase/types";

const platformLabels = {
  web: "Web",
  miniapp: "小程序",
  h5: "H5",
  game: "游戏"
} as const;

const prdStyleLabels = {
  lite: "简版",
  professional: "专业版",
  codex: "Codex"
} as const;

const debugScenarioLabels = {
  local: "本地运行",
  build: "构建失败",
  deploy: "部署失败",
  database: "数据库",
  api: "API"
} as const;

const checklistProjectLabels = {
  "saas-web": "SaaS Web",
  "tool-site": "工具站",
  "wechat-miniapp": "微信小程序",
  "mini-game": "轻游戏",
  "landing-page": "落地页"
} as const;

function truncate(value: string, max = 28) {
  return value.length <= max ? value : `${value.slice(0, max)}...`;
}

function normalizeTags(tags: string[]) {
  return tags.filter(Boolean).slice(0, 6);
}

function isHistoryType(value: string): value is HistoryType {
  return value === "prd" || value === "debug" || value === "checklist";
}

export function createPrdGenerationRecord(
  input: PrdInput,
  output: PrdOutput
): SaveGenerationInput {
  return {
    type: "prd",
    title: `${platformLabels[input.platform]} · ${truncate(input.rawIdea, 22)}`,
    summary: output.summary,
    preview:
      output.features.slice(0, 2).map((item) => item.title).join(" / ") ||
      output.summary,
    tags: normalizeTags([
      platformLabels[input.platform],
      prdStyleLabels[input.outputStyle],
      input.monetization ? "变现" : "验证"
    ]),
    inputPayload: input,
    outputPayload: output,
    userId: null,
    workspaceId: null
  };
}

export function createDebugGenerationRecord(
  input: DebugInput,
  output: DebugOutput
): SaveGenerationInput {
  return {
    type: "debug",
    title: `${debugScenarioLabels[input.scenario]} · 报错分析`,
    summary: output.plainExplanation,
    preview:
      output.probableCauses[0] ??
      output.triageSteps[0] ??
      output.rollbackAdvice,
    tags: normalizeTags([
      debugScenarioLabels[input.scenario],
      output.severity.toUpperCase(),
      ...(input.stack ? [truncate(input.stack, 18)] : [])
    ]),
    inputPayload: input,
    outputPayload: output,
    userId: null,
    workspaceId: null
  };
}

export function createChecklistGenerationRecord(
  input: ChecklistInput,
  output: ChecklistOutput
): SaveGenerationInput {
  return {
    type: "checklist",
    title: `${checklistProjectLabels[input.projectType]} · 架构清单`,
    summary: output.recommendedStack[0]?.reason ?? "已生成推荐技术栈和上线清单。",
    preview:
      output.riskWarnings[0]?.title ??
      output.recommendedStack[0]?.recommendation ??
      "已生成目录结构与模块边界。",
    tags: normalizeTags([
      checklistProjectLabels[input.projectType],
      input.hasAI ? "AI" : "No AI",
      input.hasDatabase ? "Database" : "No DB"
    ]),
    inputPayload: input,
    outputPayload: output,
    userId: null,
    workspaceId: null
  };
}

export function mapGenerationRowToHistoryItem(row: GenerationRow): HistoryItem {
  if (!isHistoryType(row.type)) {
    throw new Error("Invalid generation type");
  }

  return {
    id: row.id,
    type: row.type,
    title: row.title,
    summary: row.summary,
    preview: row.preview,
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at
  };
}

export function mapGenerationRowToDetail(
  row: GenerationRow
): PersistedGenerationDetail {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    summary: row.summary,
    preview: row.preview,
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at,
    inputPayload: row.input_payload,
    outputPayload: row.output_payload,
    userId: row.user_id,
    workspaceId: row.workspace_id
  };
}

export function mapPersistedDetailToHistoryDetail(
  detail: PersistedGenerationDetail
): HistoryDetail {
  return {
    id: detail.id,
    type: detail.type,
    title: detail.title,
    summary: detail.summary,
    preview: detail.preview,
    tags: detail.tags,
    createdAt: detail.createdAt,
    inputPayload: detail.inputPayload,
    outputPayload: detail.outputPayload
  };
}
