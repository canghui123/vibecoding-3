import assert from "node:assert/strict";
import test from "node:test";

import { handlePrdGenerateRequest } from "@/app/api/prd/generate/handler";

test("prd generate handler returns a safe error without leaking provider details", async () => {
  const response = await handlePrdGenerateRequest(
    {
      rawIdea: "我想做一个帮独立开发者更稳推进 AI 产品开发的 Web SaaS 工具",
      platform: "web",
      audienceLevel: "opc",
      monetization: true,
      outputStyle: "professional"
    },
    {
      executor: async () => {
        throw new Error("provider 401, apiKey=sk-secret, prompt=full raw prompt");
      }
    }
  );

  assert.equal(response.status, 500);

  const payload = (await response.json()) as {
    success: false;
    error: {
      message: string;
    };
  };

  assert.equal(payload.success, false);
  assert.equal(payload.error.message, "PRD 生成暂时不可用，请稍后再试。");
  assert.doesNotMatch(JSON.stringify(payload), /sk-secret|provider 401|full raw prompt/);
});
