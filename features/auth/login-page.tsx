import React from "react";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/features/auth/login-form";
import { accessFeedback } from "@/lib/constants/access-feedback";
import type { SupabaseEnvironmentReport } from "@/lib/supabase/env";

type LoginPageProps = {
  isSupabaseAvailable: boolean;
  nextPath: string;
  environmentReport: SupabaseEnvironmentReport;
  showDiagnostics?: boolean;
};

export function LoginPage({
  isSupabaseAvailable,
  nextPath,
  environmentReport,
  showDiagnostics = false
}: LoginPageProps) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-10 lg:px-6">
      <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <GlassCard className="space-y-5 p-8 lg:p-10">
          <SectionHeader
            eyebrow="Login"
            title="登录后，History 会切到你的私有记录视图。"
            description="匿名模式下你依然可以继续使用 PRD、Debug 和架构清单，但不会读取或展示任何个人历史数据。"
          />

          <div className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p>这一轮只做最小闭环：邮箱魔法链接登录、Topbar 登录态、以及按当前用户过滤的 History / 详情查询。</p>
            <p>等下一轮真正启用 RLS 后，这套 user_id 链路就能直接接上更严格的私有数据策略。</p>
            <p>登录成功后会回到：{nextPath}</p>
            <p>如果点开邮件后没能正确回跳，优先检查 Supabase 控制台里的 Auth &gt; URL Configuration。</p>
          </div>

          <div className="space-y-3 rounded-[24px] border border-slate-200/80 bg-slate-50/80 px-4 py-4 text-sm text-slate-700">
            <p>{environmentReport.publicAuth.summary}</p>
            <p>{environmentReport.trustedServerOperations.summary}</p>
            <p>{environmentReport.appUrl.summary}</p>
          </div>

          {showDiagnostics ? (
            <div className="space-y-2 rounded-[24px] border border-dashed border-slate-200/80 bg-white/70 px-4 py-4 text-xs text-slate-600">
              <p className="font-medium uppercase tracking-[0.16em] text-slate-500">配置检测摘要</p>
              <p>supabaseUrlPresent: {String(environmentReport.diagnostics.supabaseUrlPresent)}</p>
              <p>supabaseAnonKeyPresent: {String(environmentReport.diagnostics.supabaseAnonKeyPresent)}</p>
              <p>
                supabasePublishableKeyPresent:{" "}
                {String(environmentReport.diagnostics.supabasePublishableKeyPresent)}
              </p>
              <p>appUrlPresent: {String(environmentReport.diagnostics.appUrlPresent)}</p>
              <p>browserAuthReady: {String(environmentReport.diagnostics.browserAuthReady)}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="ghost">
              <Link href="/">回到首页</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/history">先看 History</Link>
            </Button>
          </div>
        </GlassCard>

        {isSupabaseAvailable ? (
          <LoginForm isSupabaseAvailable={isSupabaseAvailable} nextPath={nextPath} />
        ) : (
          <EmptyState
            title={accessFeedback.login.unavailableTitle}
            description={accessFeedback.login.unavailableDescription}
          />
        )}
      </div>
    </div>
  );
}
