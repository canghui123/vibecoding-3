import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { DebugWorkspace } from "@/features/debug-station/debug-workspace";
import { createGenerationDebugMeta } from "@/types/api";

test("debug workspace renders a stable failure state with actionable guidance", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(
    React.createElement(DebugWorkspace, {
      showDiagnostics: true,
      initialFailure: {
        message: "报错分析结果结构不稳定，请再试一次。",
        category: "schema_error",
        debugMeta: createGenerationDebugMeta({
          requestId: "req-debug-1",
          requestStarted: true,
          responseReceived: true,
          errorCategory: "schema_error",
          persisted: "not_attempted",
          providerRequestStarted: true,
          providerResponded: true,
          providerHttpStatus: 200,
          responseFormatMode: "json_object",
          schemaAttemptCount: 3
        })
      }
    })
  );

  assert.match(html, /这次生成没跑通/);
  assert.match(html, /结果结构/);
  assert.match(html, /persisted or not/);
  assert.match(html, /schemaAttemptCount/);
});
