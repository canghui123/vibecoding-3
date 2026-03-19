import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { PrdWorkspace } from "@/features/prd-translator/prd-workspace";
import { createGenerationDebugMeta } from "@/types/api";

test("prd workspace renders a stable failure state with actionable guidance", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(
    React.createElement(PrdWorkspace, {
      showDiagnostics: true,
      initialFailure: {
        message: "PRD 生成响应超时，请稍后重试。",
        category: "timeout",
        debugMeta: createGenerationDebugMeta({
          requestId: "req-prd-1",
          requestStarted: true,
          responseReceived: true,
          errorCategory: "timeout",
          persisted: "not_attempted",
          providerRequestStarted: true,
          providerResponded: false,
          responseFormatMode: "json_schema",
          schemaAttemptCount: 1,
          timedOut: true
        })
      }
    })
  );

  assert.match(html, /这次生成没跑通/);
  assert.match(html, /响应超时/);
  assert.match(html, /request started/);
  assert.match(html, /error category/);
  assert.match(html, /providerHttpStatus/);
  assert.match(html, /responseFormatMode/);
});
