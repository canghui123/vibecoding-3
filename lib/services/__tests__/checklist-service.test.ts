import assert from "node:assert/strict";
import test from "node:test";

import { generateArchitectureChecklist } from "@/lib/services/checklist-service";
import type { LlmGateway } from "@/lib/llm/types";

test("generateArchitectureChecklist returns a stable checklist result shape", async () => {
  const result = await generateArchitectureChecklist({
    projectType: "saas-web",
    hasAuth: true,
    hasPayment: false,
    hasAI: true,
    hasDatabase: true
  }, {
    gateway: {
      generateObject: async ({ schema }) => ({
        status: "success",
        data: schema.parse({
          recommendedStack: [
            {
              layer: "Frontend",
              recommendation: "Next.js 15",
              reason: "适合 Web SaaS 首版"
            }
          ],
          folderStructure: "src/\n  app/\n  features/",
          moduleBoundaries: [
            {
              module: "Auth",
              responsibility: "处理登录与会话",
              interfaces: ["Supabase SSR Auth"]
            }
          ],
          devChecklist: [
            {
              id: "dev-1",
              title: "搭基础架构",
              description: "先把项目结构和鉴权打稳"
            }
          ],
          launchChecklist: [
            {
              id: "launch-1",
              title: "配置环境变量",
              description: "确认 staging / production 域名和密钥"
            }
          ],
          riskWarnings: [
            {
              title: "不要过早扩功能",
              description: "先验证核心闭环",
              severity: "important"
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

  assert.equal(Array.isArray(result.recommendedStack), true);
  assert.equal(typeof result.folderStructure, "string");
  assert.equal(Array.isArray(result.moduleBoundaries), true);
  assert.equal(Array.isArray(result.devChecklist), true);
  assert.equal(Array.isArray(result.launchChecklist), true);
  assert.equal(Array.isArray(result.riskWarnings), true);
});
