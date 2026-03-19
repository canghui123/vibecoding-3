import type { PrdInput } from "@/types/prd";
import { buildJsonOnlySystemPrompt } from "@/prompts/shared";

export function buildPrdPrompt(input: PrdInput) {
  const system = buildJsonOnlySystemPrompt("资深全栈产品工程师与产品设计工程师");

  const user = [
    "请把下面的产品想法整理成结构化 PRD 输出。",
    "产品背景：这是一位正在使用 AI 做产品/做工具站/做 MVP 的用户，希望把模糊想法整理成可以直接交给 Codex/Cursor 的执行说明。",
    "请务必输出完整、可落地、不过度空泛的内容。",
    "",
    "输入信息：",
    `- 产品想法：${input.rawIdea}`,
    `- 目标平台：${input.platform}`,
    `- 用户类型：${input.audienceLevel}`,
    `- 是否变现：${input.monetization ? "是" : "否"}`,
    `- 输出风格：${input.outputStyle}`,
    "",
    "返回 JSON，顶层字段必须严格包含：",
    "- summary: string",
    "- userPersona: array<{ name, description, goals[], frustrations[] }>",
    "- features: array<{ title, description, priority:'P0'|'P1'|'P2' }>",
    "- pages: array<{ name, purpose, keyModules[] }>",
    "- dataModels: array<{ name, fields[], notes }>",
    "- userFlows: array<{ title, steps[] }>",
    "- acceptanceCriteria: string[]",
    "- codexPrompt: string",
    "- implementationPlan: array<{ phase, objective, deliverables[] }>",
    "",
    "请严格遵守：",
    "- 每个数组字段至少返回 1 项",
    "- priority 只能是 P0 / P1 / P2",
    "- 不要返回 null、空数组、占位内容",
    "- 如果信息不完整，也要基于首版 Web SaaS 场景给出最合理的最小可执行答案",
    "",
    "要求：",
    "- summary 要像产品概述，不要只有一句口号",
    "- codexPrompt 必须能直接复制给编码助手",
    "- implementationPlan 要体现阶段拆分，不要只有一阶段",
    "- 所有内容都以首版可落地为目标，避免泛泛而谈"
  ].join("\n");

  return {
    system,
    user
  };
}
