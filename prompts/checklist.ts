import type { ChecklistInput } from "@/types/checklist";
import { buildJsonOnlySystemPrompt } from "@/prompts/shared";

export function buildChecklistPrompt(input: ChecklistInput) {
  const system = buildJsonOnlySystemPrompt("资深架构师与交付风控顾问");

  const user = [
    "请为下面的项目生成首版架构清单，重点是稳、可运行、可继续迭代。",
    "",
    "输入信息：",
    `- 项目类型：${input.projectType}`,
    `- 是否有登录：${input.hasAuth ? "是" : "否"}`,
    `- 是否有支付：${input.hasPayment ? "是" : "否"}`,
    `- 是否接 AI API：${input.hasAI ? "是" : "否"}`,
    `- 是否需要数据库：${input.hasDatabase ? "是" : "否"}`,
    "",
    "返回 JSON，顶层字段必须严格包含：",
    "- recommendedStack: array<{ layer, recommendation, reason }>",
    "- folderStructure: string",
    "- moduleBoundaries: array<{ module, responsibility, interfaces[] }>",
    "- devChecklist: array<{ id, title, description }>",
    "- launchChecklist: array<{ id, title, description }>",
    "- riskWarnings: array<{ title, description, severity:'watch'|'important'|'critical' }>",
    "",
    "要求：",
    "- folderStructure 要是可读的代码块字符串",
    "- moduleBoundaries 要体现清晰边界",
    "- devChecklist 和 launchChecklist 都要具体可执行",
    "- riskWarnings 要突出容易踩坑的点，不要泛泛而谈"
  ].join("\n");

  return {
    system,
    user
  };
}
