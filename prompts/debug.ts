import type { DebugInput } from "@/types/debug";
import { buildJsonOnlySystemPrompt } from "@/prompts/shared";

export function buildDebugPrompt(input: DebugInput) {
  const system = buildJsonOnlySystemPrompt("资深调试工程师与全栈问题排查顾问");

  const user = [
    "请分析下面的报错，并给出适合直接复制给 Codex/Cursor 的修复输出。",
    "",
    "输入信息：",
    `- 报错文本：${input.errorText}`,
    `- 报错场景：${input.scenario}`,
    `- 我刚做了什么：${input.whatChanged}`,
    `- 技术栈补充：${input.stack ?? "未提供"}`,
    "",
    "返回 JSON，顶层字段必须严格包含：",
    "- severity: 'low'|'medium'|'high'|'critical'",
    "- plainExplanation: string",
    "- probableCauses: string[]",
    "- triageSteps: string[]",
    "- fixPrompt: string",
    "- rollbackAdvice: string",
    "- doNotTouch: string[]",
    "",
    "请严格遵守：",
    "- probableCauses / triageSteps / doNotTouch 都至少返回 1 项",
    "- severity 只能是 low / medium / high / critical",
    "- 不要返回 null、空数组、占位词",
    "- 如果信息不足，也要给出最可能、最保守、最适合继续排查的答案",
    "",
    "要求：",
    "- plainExplanation 要说人话，不要只重复报错",
    "- probableCauses 和 triageSteps 要具体、可执行",
    "- fixPrompt 要能直接发给编码助手",
    "- doNotTouch 要提醒用户哪些地方不要乱改",
    "- 如果风险高，rollbackAdvice 要明确是否建议回滚"
  ].join("\n");

  return {
    system,
    user
  };
}
