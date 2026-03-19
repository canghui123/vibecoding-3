import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { GenerationFailureState } from "@/components/shared/generation-failure-state";
import { createGenerationDebugMeta } from "@/types/api";

test("generation failure state always renders a diagnostics summary when diagnostics are enabled", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(
    React.createElement(GenerationFailureState, {
      description: "PRD 生成结果暂时不稳定，请稍后再试。",
      category: "invalid_output",
      showDiagnostics: true
    })
  );

  assert.match(html, /这次生成没跑通/);
  assert.match(html, /内部调试摘要/);
  assert.match(html, /diagnosticsVisible: true/);
  assert.match(html, /debugMetaPresent: false/);
  assert.match(html, /request started: false/);
  assert.match(html, /response received: false/);
});

test("generation failure state shows full safe diagnostics when debug meta exists", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(
    React.createElement(GenerationFailureState, {
      description: "报错分析结果暂时不稳定，请稍后再试。",
      category: "schema_error",
      showDiagnostics: true,
      debugMeta: createGenerationDebugMeta({
        requestId: "debug-req-1",
        requestStarted: true,
        responseReceived: true,
        errorCategory: "schema_error",
        persisted: "not_attempted",
        providerRequestStarted: true,
        providerResponded: true,
        providerHttpStatus: 422,
        providerErrorType: "invalid_request_error",
        providerErrorCode: "schema_validation_failed",
        responseFormatMode: "json_object",
        schemaAttemptCount: 2,
        timedOut: false
      })
    })
  );

  assert.match(html, /内部调试摘要/);
  assert.match(html, /debugMetaPresent: true/);
  assert.match(html, /error category: schema_error/);
  assert.match(html, /providerHttpStatus: 422/);
  assert.match(html, /providerErrorType: invalid_request_error/);
  assert.match(html, /providerErrorCode: schema_validation_failed/);
  assert.match(html, /responseFormatMode: json_object/);
  assert.match(html, /schemaAttemptCount: 2/);
  assert.match(html, /timedOut: false/);
  assert.match(html, /persisted or not: not_attempted/);
});
