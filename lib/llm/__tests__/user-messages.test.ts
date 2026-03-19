import assert from "node:assert/strict";
import test from "node:test";

import { getGenerationFailureCategory, getLlmUserFacingMessage } from "@/lib/llm/user-messages";

test("llm timeout maps to timeout category", () => {
  assert.equal(getGenerationFailureCategory("llm_timeout"), "timeout");
});

test("invalid llm output maps to invalid_output category", () => {
  assert.equal(getGenerationFailureCategory("llm_invalid_output"), "invalid_output");
});

test("schema mismatch maps to schema_error category", () => {
  assert.equal(getGenerationFailureCategory("llm_schema_error"), "schema_error");
});

test("schema mismatch returns a stable user-facing message", () => {
  assert.match(getLlmUserFacingMessage("prd", "llm_schema_error"), /结果结构/);
});
