import assert from "node:assert/strict";
import test from "node:test";

import { analyzeDebugInput } from "@/lib/services/debug-service";
import type { LlmGateway } from "@/lib/llm/types";

test("analyzeDebugInput returns a stable debug analysis shape", async () => {
  const result = await analyzeDebugInput({
    errorText: "TypeError: Cannot read properties of undefined",
    scenario: "local",
    whatChanged: "我刚把一个组件拆成了多个文件",
    stack: "Next.js 15 + TypeScript"
  }, {
    gateway: {
      generateObject: async ({ schema }) => ({
        status: "success",
        data: schema.parse({
          severity: "high",
          plainExplanation: "这是一个空值引用问题。",
          probableCauses: ["最近拆文件时丢了 props 传递"],
          triageSteps: ["先定位 undefined 的来源", "检查最近改动的组件边界"],
          fixPrompt: "请帮我修复这个 undefined 错误。",
          rollbackAdvice: "如果发布阻塞，先回滚最近一次高风险改动。",
          doNotTouch: ["不要先全局替换状态管理", "不要一次性重写整个页面"]
        }),
        raw: "{}",
        attempts: 1,
        provider: "test-provider",
        model: "test-model"
      })
    } satisfies Pick<LlmGateway, "generateObject">
  });

  assert.match(result.severity, /low|medium|high|critical/);
  assert.equal(typeof result.plainExplanation, "string");
  assert.equal(Array.isArray(result.probableCauses), true);
  assert.equal(Array.isArray(result.triageSteps), true);
  assert.equal(typeof result.fixPrompt, "string");
  assert.equal(typeof result.rollbackAdvice, "string");
  assert.equal(Array.isArray(result.doNotTouch), true);
});
