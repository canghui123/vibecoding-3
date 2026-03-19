import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LeadCapturePage } from "@/features/leads/lead-capture-page";

test("lead capture page renders the minimal beta form fields", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(React.createElement(LeadCapturePage));

  assert.match(html, /留下联系方式，获取内测资格 \/ 模板包 \/ 后续通知/);
  assert.match(html, /称呼/);
  assert.match(html, /联系方式（微信或邮箱）/);
  assert.match(html, /你最想解决的问题/);
  assert.match(html, /提交并获取内测信息/);
});
