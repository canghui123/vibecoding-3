import assert from "node:assert/strict";
import test from "node:test";

import { handleLeadCaptureRequest } from "@/app/api/leads/handler";
import type { LeadCaptureInput, LeadCaptureOutput } from "@/types/lead";

const input: LeadCaptureInput = {
  name: "测试用户",
  contact: "test@example.com",
  problem: "我想先试用 PRD 和 Debug，再决定要不要进入内测。",
  source: "landing"
};

test("lead capture handler returns a success payload when the submission succeeds", async () => {
  const response = await handleLeadCaptureRequest(input, {
    executor: async () =>
      ({
        accepted: true,
        message: "已收到你的联系方式。"
      }) satisfies LeadCaptureOutput
  });

  const json = await response.json();

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  assert.equal(json.data.accepted, true);
});

test("lead capture handler returns a safe error without leaking contact details", async () => {
  const response = await handleLeadCaptureRequest(input, {
    executor: async () => {
      throw new Error("db timeout for test@example.com");
    }
  });

  const json = await response.json();

  assert.equal(response.status, 500);
  assert.equal(json.success, false);
  assert.match(json.error.message, /留资通道/);
  assert.doesNotMatch(JSON.stringify(json), /test@example\.com/);
});
