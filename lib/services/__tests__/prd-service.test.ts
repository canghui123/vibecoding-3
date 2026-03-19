import assert from "node:assert/strict";
import test from "node:test";

import { generatePrdFromIdea } from "@/lib/services/prd-service";
import type { LlmGateway } from "@/lib/llm/types";

test("generatePrdFromIdea returns a stable PRD result shape", async () => {
  const result = await generatePrdFromIdea({
    rawIdea: "我想做一个帮小红书用户梳理 AI 创业产品需求的工具",
    platform: "web",
    audienceLevel: "beginner",
    monetization: true,
    outputStyle: "professional"
  }, {
    gateway: {
      generateObject: async ({ schema }) => ({
        status: "success",
        data: schema.parse({
          summary: "这是摘要",
          userPersona: [
            {
              name: "新手开发者",
              description: "第一次做产品的独立开发者",
              goals: ["尽快做出 MVP"],
              frustrations: ["不知道怎么写 PRD"]
            }
          ],
          features: [
            {
              title: "PRD 翻译器",
              description: "把想法转成结构化需求",
              priority: "P0"
            }
          ],
          pages: [
            {
              name: "首页",
              purpose: "承接流量",
              keyModules: ["Hero", "CTA"]
            }
          ],
          dataModels: [
            {
              name: "Generation",
              fields: ["id", "type", "content"],
              notes: "用于保存生成结果"
            }
          ],
          userFlows: [
            {
              title: "从想法到生成",
              steps: ["输入想法", "生成结果"]
            }
          ],
          acceptanceCriteria: ["能生成结构化 PRD"],
          codexPrompt: "请基于以下 PRD 开始编码",
          implementationPlan: [
            {
              phase: "Phase 1",
              objective: "搭好 MVP",
              deliverables: ["Landing Page"]
            }
          ]
        }),
        raw: "{}",
        attempts: 1,
        provider: "test-provider",
        model: "test-model"
      })
    } satisfies Pick<LlmGateway, "generateObject">
  });

  assert.equal(typeof result.summary, "string");
  assert.equal(Array.isArray(result.features), true);
  assert.equal(Array.isArray(result.pages), true);
  assert.equal(Array.isArray(result.dataModels), true);
  assert.equal(Array.isArray(result.userFlows), true);
  assert.equal(Array.isArray(result.acceptanceCriteria), true);
  assert.equal(typeof result.codexPrompt, "string");
  assert.equal(Array.isArray(result.implementationPlan), true);
});
