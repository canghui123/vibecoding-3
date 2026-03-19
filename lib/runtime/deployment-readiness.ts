import { getPostHogEnvironment } from "@/lib/analytics/env";
import { getLlmEnv } from "@/lib/llm/env";
import { getSentryDsn, getPublicSentryDsn } from "@/lib/monitoring/sentry";
import {
  getSupabaseBrowserAuthReadiness,
  getSupabaseBrowserEnv,
  getSupabaseEnvironmentReport
} from "@/lib/supabase/env";

type ReadinessStatus = "ready" | "limited" | "unavailable" | "attention";

type ReadinessItem = {
  status: ReadinessStatus;
  summary: string;
  action: string;
  missing: string[];
};

type UrlItem = {
  status: "provided" | "missing" | "ready" | "attention";
  summary: string;
  value: string | null;
};

function formatModuleList(items: string[]) {
  return items.join("、");
}

export type DeploymentReadinessReport = {
  summary: {
    status: "ready" | "degraded" | "blocked";
    headline: string;
    recommendation: string;
  };
  auth: ReadinessItem;
  llm: ReadinessItem;
  analytics: ReadinessItem & {
    mode: "direct" | "proxy";
  };
  monitoring: ReadinessItem;
  history: ReadinessItem;
  urls: {
    appUrl: UrlItem;
    canonicalUrl: UrlItem;
    redirect: UrlItem;
  };
  diagnostics: {
    supabaseUrlPresent: boolean;
    supabaseAnonKeyPresent: boolean;
    supabasePublishableKeyPresent: boolean;
    appUrlPresent: boolean;
    browserAuthReady: boolean;
  };
};

const CANONICAL_URL_KEYS = ["NEXT_PUBLIC_CANONICAL_URL", "CANONICAL_URL"] as const;

function readFirst(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return null;
}

function getRedirectUrl(appUrl: string | null) {
  if (!appUrl) {
    return null;
  }

  try {
    return new URL("/auth/confirm", appUrl).toString();
  } catch {
    return null;
  }
}

export function getDeploymentReadinessReport(): DeploymentReadinessReport {
  const supabase = getSupabaseEnvironmentReport();
  const browserAuth = getSupabaseBrowserAuthReadiness();
  const browserSupabase = getSupabaseBrowserEnv();
  const llm = getLlmEnv();
  const analytics = getPostHogEnvironment();
  const publicSentryDsn = getPublicSentryDsn();
  const sentryDsn = getSentryDsn();
  const canonicalUrl = readFirst(CANONICAL_URL_KEYS);
  const redirectUrl = getRedirectUrl(supabase.appUrl.value);

  const auth: ReadinessItem =
    browserAuth.browserAuthReady
      ? {
          status: "ready",
          summary: "登录与私有 history 可用。",
          action: redirectUrl
            ? "继续验证 magic link 回跳和登录后回到原页面。"
            : "补上 NEXT_PUBLIC_APP_URL，并确认 Supabase Auth > URL Configuration。",
          missing: redirectUrl ? [] : ["NEXT_PUBLIC_APP_URL"]
        }
      : {
          status: "unavailable",
          summary: "Supabase Auth 尚未配置完整。",
          action: "补齐 NEXT_PUBLIC_SUPABASE_URL，以及 NEXT_PUBLIC_SUPABASE_ANON_KEY 或 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY。",
          missing: [
            ...(!browserSupabase.diagnostics.supabaseUrlPresent ? ["NEXT_PUBLIC_SUPABASE_URL"] : []),
            ...(!browserSupabase.diagnostics.supabaseAnonKeyPresent
            && !browserSupabase.diagnostics.supabasePublishableKeyPresent
              ? ["NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
              : [])
          ]
        };

  const llmItem: ReadinessItem =
    llm.status === "available"
      ? {
          status: "ready",
          summary: `LLM Gateway 已连接，当前模型为 ${llm.model ?? "已配置模型"}。`,
          action: "在 staging 实测 PRD / Debug / Checklist 三条生成链路。",
          missing: []
        }
      : {
          status: "unavailable",
          summary: "LLM Gateway 缺少配置。",
          action: "补齐 LLM_BASE_URL / LLM_API_KEY / LLM_MODEL；在此之前三条生成链路会继续返回安全错误文案。",
          missing: [
            ...(!llm.baseUrl ? ["LLM_BASE_URL"] : []),
            ...(!llm.apiKey ? ["LLM_API_KEY"] : []),
            ...(!llm.model ? ["LLM_MODEL"] : [])
          ]
        };

  const analyticsItem: DeploymentReadinessReport["analytics"] =
    analytics.status === "available"
      ? {
          status: "ready",
          mode: analytics.mode,
          summary:
            analytics.mode === "proxy"
              ? "PostHog 已开启代理。"
              : "PostHog 已直连配置完成。",
          action:
            analytics.mode === "proxy"
              ? "在 PostHog 中确认 landing_view、click_primary_cta 是否正常入库。"
              : "可先直连验证事件模型，若浏览器拦截较多再打开代理。",
          missing: analytics.mode === "proxy" ? [] : ["NEXT_PUBLIC_POSTHOG_PROXY_PATH（可选）"]
        }
      : {
          status: "limited",
          mode: analytics.mode,
          summary: "PostHog 尚未配置，当前埋点会安全 no-op。",
          action: "如需看 landing 和生成漏斗，至少补 NEXT_PUBLIC_POSTHOG_KEY；若浏览器拦截较多，再补 NEXT_PUBLIC_POSTHOG_HOST / NEXT_PUBLIC_POSTHOG_PROXY_PATH。",
          missing: ["NEXT_PUBLIC_POSTHOG_KEY"]
        };

  const monitoring: ReadinessItem = publicSentryDsn
    ? {
        status: "ready",
        summary: "Sentry 浏览器与服务端关键错误路径可观测。",
        action: "在 staging 人工触发一次 route / LLM 错误，确认事件已上报。",
        missing: []
      }
    : sentryDsn
      ? {
          status: "limited",
          summary: "Sentry 仅服务端可用。",
          action: "如需更完整地看 staging 的浏览器侧异常，再补 NEXT_PUBLIC_SENTRY_DSN。",
          missing: ["NEXT_PUBLIC_SENTRY_DSN"]
        }
      : {
          status: "limited",
          summary: "Sentry 尚未配置，当前监控会安全 no-op。",
          action: "如需看 route / LLM / history 的真实错误趋势，至少补 NEXT_PUBLIC_SENTRY_DSN；需要区分服务端来源时再补 SENTRY_DSN。",
          missing: ["NEXT_PUBLIC_SENTRY_DSN"]
        };

  const history: ReadinessItem =
    supabase.privateHistory.status === "ready"
      ? {
          status: "ready",
          summary: "History / Detail 可联调。",
          action: "用两个账号验证隔离，并确认匿名状态只展示空态。",
          missing: []
        }
      : {
          status: "unavailable",
          summary: "History / Detail 当前不可联调。",
          action: "先补 Auth 相关 env，再检查 Supabase RLS 和回调域名。",
          missing: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
        };

  const appUrl: UrlItem = {
    status: supabase.appUrl.value ? "provided" : "missing",
    summary: supabase.appUrl.value
      ? "应用地址已配置。"
      : "尚未配置应用基础地址，magic link 和 canonical 校验会变得不可靠。",
    value: supabase.appUrl.value
  };

  const canonical: UrlItem = {
    status: canonicalUrl ? "provided" : "missing",
    summary: canonicalUrl
      ? "Canonical 已配置。"
      : "尚未配置 canonical URL，SEO 与分享预览会缺少稳定基准。",
    value: canonicalUrl
  };

  const redirect: UrlItem = {
    status: redirectUrl && supabase.publicAuth.status === "ready" ? "ready" : "attention",
    summary:
      redirectUrl && supabase.publicAuth.status === "ready"
        ? "Auth callback 地址可推导。请确认 Supabase Redirect URLs 与应用域名一致。"
        : "请确认 NEXT_PUBLIC_APP_URL 与 Supabase Redirect URLs / Site URL 一致。",
    value: redirectUrl
  };

  const blocking =
    auth.status === "unavailable" ||
    llmItem.status === "unavailable" ||
    history.status === "unavailable";
  const blockingModules = [
    ...(auth.status === "unavailable" ? ["Auth"] : []),
    ...(llmItem.status === "unavailable" ? ["LLM Gateway"] : []),
    ...(history.status === "unavailable" ? ["History"] : [])
  ];
  const degradedModules = [
    ...(analyticsItem.status !== "ready" ? ["Analytics"] : []),
    ...(monitoring.status !== "ready" ? ["Monitoring"] : []),
    ...(redirect.status !== "ready" ? ["Auth Redirect"] : []),
    ...(canonical.status === "missing" ? ["Canonical URL"] : [])
  ];
  const needsAttention =
    analyticsItem.status !== "ready" ||
    monitoring.status !== "ready" ||
    redirect.status !== "ready" ||
    canonical.status === "missing";

  return {
    summary: blocking
      ? {
          status: "blocked",
          headline: `当前还有 ${formatModuleList(blockingModules)} 未就绪。`,
          recommendation:
            degradedModules.length > 0
              ? `Blocked：先补齐 ${formatModuleList(blockingModules)}，再补 ${formatModuleList(degradedModules)} 以完成更完整的 staging 联调与观测。`
              : `Blocked：先补齐 ${formatModuleList(blockingModules)}，再继续 staging 联调，当前不建议进入小流量。`
        }
      : needsAttention
        ? {
            status: "degraded",
            headline: `当前可继续 staging 联调，但仍建议补齐 ${formatModuleList(degradedModules)}。`,
            recommendation: `Degraded：核心链路已可联调，先完成登录、生成、history 验证，再补 ${formatModuleList(degradedModules)} 后进入小流量。`
          }
        : {
            status: "ready",
            headline: "当前环境已具备 staging / pre-production 联调条件。",
            recommendation: "Ready：可以继续执行真实 staging 联调，通过后进入首批小流量。"
          },
    auth,
    llm: llmItem,
    analytics: analyticsItem,
    monitoring,
    history,
    urls: {
      appUrl,
      canonicalUrl: canonical,
      redirect
    },
    diagnostics: supabase.diagnostics
  };
}

export function isOpsPageEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_OPS_PAGE === "true";
}
