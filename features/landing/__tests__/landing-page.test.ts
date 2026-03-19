import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LandingPage } from "@/features/landing/landing-page";

test("landing page includes conversion CTAs and example preview cards", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(React.createElement(LandingPage));

  assert.match(html, /先看看你能拿到什么结果/);
  assert.match(html, /从一句想法，到可执行 PRD/);
  assert.match(html, /从一段报错，到排查顺序和修复建议/);
  assert.match(html, /从想上线，到知道自己还缺什么/);
  assert.match(html, /立即试用 PRD 翻译器/);
  assert.match(html, /试试 Debug 救急站/);
  assert.match(html, /获取内测资格 \/ 留下联系方式/);
});
