import assert from "node:assert/strict";
import test from "node:test";

import { executePrdGeneration } from "@/lib/services/generation-workflows";
import type { PrdOutput } from "@/types/prd";

const examplePrdOutput: PrdOutput = {
  summary: "这是摘要",
  userPersona: [
    {
      name: "独立开发者",
      description: "正在用 AI 做产品的人",
      goals: ["快速上线"],
      frustrations: ["需求不清晰"]
    }
  ],
  features: [
    {
      title: "PRD 翻译器",
      description: "将想法转成结构化 PRD",
      priority: "P0"
    }
  ],
  pages: [
    {
      name: "首页",
      purpose: "承接和转化",
      keyModules: ["Hero", "CTA"]
    }
  ],
  dataModels: [
    {
      name: "Generation",
      fields: ["id", "type", "content"],
      notes: "用于保存生成记录"
    }
  ],
  userFlows: [
    {
      title: "生成流程",
      steps: ["输入想法", "点击生成", "查看结果"]
    }
  ],
  acceptanceCriteria: ["结果结构完整"],
  codexPrompt: "请开始实现这个项目。",
  implementationPlan: [
    {
      phase: "第一阶段",
      objective: "完成 MVP",
      deliverables: ["Landing Page", "PRD 页面"]
    }
  ]
};

test("executePrdGeneration still returns the main result when persistence fails", async () => {
  const warnings: unknown[] = [];

  const result = await executePrdGeneration(
    {
      rawIdea: "我想做一个帮独立开发者整理需求和调试信息的工具",
      platform: "web",
      audienceLevel: "opc",
      monetization: true,
      outputStyle: "professional"
    },
    {
      context: {
        mode: "authenticated",
        userId: "user-1",
        workspaceId: null
      },
      repository: {
        saveGeneration: async () => ({
          status: "error",
          code: "insert_failed",
          message: "insert failed"
        })
      },
      prdGenerator: async () => examplePrdOutput,
      logger: (payload) => warnings.push(payload)
    }
  );

  assert.equal(typeof result.summary, "string");
  assert.equal(Array.isArray(result.features), true);
  assert.equal(warnings.length, 1);
});

test("executePrdGeneration writes user_id when an authenticated persistence context exists", async () => {
  let capturedUserId: string | null | undefined;

  await executePrdGeneration(
    {
      rawIdea: "我想做一个帮独立开发者整理需求和调试信息的工具",
      platform: "web",
      audienceLevel: "opc",
      monetization: true,
      outputStyle: "professional"
    },
    {
      context: {
        mode: "authenticated",
        userId: "user-1",
        workspaceId: null
      },
      repository: {
        saveGeneration: async (input) => {
          capturedUserId = input.userId;

          return {
            status: "success",
            data: {
              id: "generation-1"
            }
          };
        }
      },
      prdGenerator: async () => examplePrdOutput
    }
  );

  assert.equal(capturedUserId, "user-1");
});

test("executePrdGeneration skips private persistence when there is no logged-in user", async () => {
  let wasCalled = false;

  await executePrdGeneration(
    {
      rawIdea: "我想做一个帮独立开发者整理需求和调试信息的工具",
      platform: "web",
      audienceLevel: "opc",
      monetization: true,
      outputStyle: "professional"
    },
    {
      context: {
        mode: "anonymous",
        userId: null,
        workspaceId: null
      },
      repository: {
        saveGeneration: async () => {
          wasCalled = true;

          return {
            status: "success",
            data: {
              id: "generation-2"
            }
          };
        }
      },
      prdGenerator: async () => examplePrdOutput
    }
  );

  assert.equal(wasCalled, false);
});

test("executePrdGeneration does not write private history when generation fails", async () => {
  let wasCalled = false;

  await assert.rejects(
    () =>
      executePrdGeneration(
        {
          rawIdea: "我想做一个帮独立开发者整理需求和调试信息的工具",
          platform: "web",
          audienceLevel: "opc",
          monetization: true,
          outputStyle: "professional"
        },
        {
          context: {
            mode: "authenticated",
            userId: "user-1",
            workspaceId: null
          },
          repository: {
            saveGeneration: async () => {
              wasCalled = true;

              return {
                status: "success",
                data: {
                  id: "generation-3"
                }
              };
            }
          },
          prdGenerator: async () => {
            throw new Error("LLM failed");
          }
        }
      ),
    /LLM failed/
  );

  assert.equal(wasCalled, false);
});
