import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LoginPage } from "@/features/auth/login-page";
import type { SupabaseEnvironmentReport } from "@/lib/supabase/env";

const unavailableReport: SupabaseEnvironmentReport = {
  publicAuth: {
    status: "unavailable",
    summary: "公开 Auth 配置缺失，匿名主流程仍可用，但登录、私有 History 和 magic link 回调无法联调。",
    missing: ["url", "publishableKey"]
  },
  privateHistory: {
    status: "unavailable",
    summary: "当前环境无法进入私有 History / Detail 联调。"
  },
  trustedServerOperations: {
    status: "limited",
    summary: "未配置 service role。普通登录和私有 History 不受影响，但受控 backfill / 维护脚本暂不可用。",
    missing: ["serviceRoleKey"]
  },
  appUrl: {
    status: "missing",
    value: null,
    source: null,
    summary: "未提供应用域名提示。staging 联调时请手动确认 Supabase 控制台中的 Site URL / Redirect URLs 与部署域名一致。"
  },
  diagnostics: {
    supabaseUrlPresent: false,
    supabaseAnonKeyPresent: false,
    supabasePublishableKeyPresent: false,
    appUrlPresent: false,
    browserAuthReady: false
  }
};

test("login page renders a clear unavailable state without blocking anonymous usage", () => {
  (globalThis as typeof globalThis & { React?: typeof React }).React = React;

  const html = renderToStaticMarkup(
    React.createElement(LoginPage, {
      isSupabaseAvailable: false,
      nextPath: "/history",
      environmentReport: unavailableReport,
      showDiagnostics: true
    })
  );

  assert.match(html, /当前环境还没接上登录能力/);
  assert.match(html, /匿名生成仍然可用/);
  assert.match(html, /browserAuthReady: false/);
});
