import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeader } from "@/components/shared/section-header";
import { LinkStabilityPanel } from "@/features/ops/link-stability-panel";
import type { DeploymentReadinessReport } from "@/lib/runtime/deployment-readiness";

type OpsPageProps = {
  report: DeploymentReadinessReport;
};

export function toOpsGrade(
  status: "ready" | "limited" | "unavailable" | "attention" | "provided" | "missing"
) {
  if (status === "ready" || status === "provided") {
    return "ready";
  }

  if (status === "unavailable") {
    return "blocked";
  }

  return "degraded";
}

function StatusBadge({
  status
}: {
  status: "ready" | "limited" | "unavailable" | "attention" | "provided" | "missing" | "degraded" | "blocked";
}) {
  const normalizedStatus =
    status === "degraded" || status === "blocked" ? status : toOpsGrade(status);
  const styles =
    normalizedStatus === "ready"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
      : normalizedStatus === "degraded"
        ? "bg-amber-50 text-amber-700 border-amber-200/80"
        : "bg-rose-50 text-rose-700 border-rose-200/80";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${styles}`}>
      {normalizedStatus}
    </span>
  );
}

function StatusCard({
  title,
  status,
  summary,
  action,
  missing,
  extra
}: {
  title: string;
  status: "ready" | "limited" | "unavailable" | "attention";
  summary: string;
  action: string;
  missing: string[];
  extra?: string;
}) {
  return (
    <GlassCard className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
          <p className="text-base font-semibold text-foreground">{summary}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="text-sm leading-7 text-muted-foreground">{action}</p>
      {missing.length > 0 ? (
        <p className="text-xs leading-6 text-slate-500">缺少：{missing.join("、")}</p>
      ) : null}
      {extra ? <p className="text-xs leading-6 text-slate-500">{extra}</p> : null}
    </GlassCard>
  );
}

function UrlCard({
  title,
  status,
  summary,
  value
}: {
  title: string;
  status: "provided" | "missing" | "ready" | "attention";
  summary: string;
  value: string | null;
}) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
        <StatusBadge status={status} />
      </div>
      <p className="text-sm leading-7 text-muted-foreground">{summary}</p>
      <p className="rounded-[18px] bg-slate-900/5 px-4 py-3 text-sm text-slate-700">
        {value ?? "未提供"}
      </p>
    </GlassCard>
  );
}

export function OpsPage({ report }: OpsPageProps) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl space-y-8 px-4 py-10 lg:px-6">
      <SectionHeader
        eyebrow="Ops"
        title="环境状态摘要"
        description="这页只用于 staging / pre-production 自检，不展示任何 secret、token 或 cookie。"
      />

      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Summary</p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{report.summary.headline}</h2>
          </div>
          <StatusBadge status={report.summary.status} />
        </div>
        <div className="rounded-[20px] bg-slate-900/5 px-4 py-4 text-sm leading-7 text-slate-700">
          <p className="font-medium text-foreground">最后建议</p>
          <p>{report.summary.recommendation}</p>
        </div>
      </GlassCard>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <StatusCard {...report.auth} title="Auth" />
        <StatusCard {...report.llm} title="LLM Gateway" />
        <StatusCard
          {...report.analytics}
          title="Analytics"
          extra={
            report.analytics.status === "ready"
              ? report.analytics.mode === "proxy"
                ? "当前使用 Next.js 内部代理收集浏览器事件。"
                : "当前使用浏览器直连模式。"
              : "当前不会初始化 PostHog client，浏览器埋点会安全 no-op。"
          }
        />
        <StatusCard {...report.monitoring} title="Monitoring" />
        <StatusCard {...report.history} title="History" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <UrlCard title="App URL" {...report.urls.appUrl} />
        <UrlCard title="Canonical URL" {...report.urls.canonicalUrl} />
        <UrlCard title="Auth Redirect" {...report.urls.redirect} />
      </div>

      <GlassCard className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Diagnostics</p>
          <StatusBadge status={report.auth.status} />
        </div>
        <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-3">
          <p>supabaseUrlPresent: {String(report.diagnostics.supabaseUrlPresent)}</p>
          <p>supabaseAnonKeyPresent: {String(report.diagnostics.supabaseAnonKeyPresent)}</p>
          <p>supabasePublishableKeyPresent: {String(report.diagnostics.supabasePublishableKeyPresent)}</p>
          <p>appUrlPresent: {String(report.diagnostics.appUrlPresent)}</p>
          <p>browserAuthReady: {String(report.diagnostics.browserAuthReady)}</p>
        </div>
      </GlassCard>

      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Link Stability</p>
          <h3 className="text-lg font-semibold text-foreground">最近一次本地试用摘要</h3>
          <p className="text-sm leading-7 text-muted-foreground">
            这里只显示当前浏览器最近一次 PRD / Debug 试用的安全摘要，不展示原始输入、prompt 或密钥。
          </p>
        </div>
        <LinkStabilityPanel />
      </section>
    </div>
  );
}
