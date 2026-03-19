type MissingField = "url" | "publishableKey";
type OptionalField = "serviceRoleKey" | "appUrl";

export type SupabaseBrowserEnvState = {
  status: "available" | "unavailable";
  url: string | null;
  publishableKey: string | null;
  keySource: "anon" | "publishable" | null;
  diagnostics: SupabaseBrowserAuthReadiness;
  missing: Array<"url" | "publicKey">;
};

export type SupabaseBrowserAuthReadiness = {
  supabaseUrlPresent: boolean;
  supabaseAnonKeyPresent: boolean;
  supabasePublishableKeyPresent: boolean;
  browserAuthReady: boolean;
};

export type SupabaseEnvState = {
  status: "available" | "unavailable";
  url: string | null;
  publishableKey: string | null;
  serviceRoleKey: string | null;
  aliases: {
    urlKey: string | null;
    publishableKeyKey: string | null;
    serviceRoleKeyKey: string | null;
  };
  missing: MissingField[];
};

export type SupabaseEnvironmentReport = {
  publicAuth: {
    status: "ready" | "unavailable";
    summary: string;
    missing: MissingField[];
  };
  privateHistory: {
    status: "ready" | "unavailable";
    summary: string;
  };
  trustedServerOperations: {
    status: "ready" | "limited";
    summary: string;
    missing: OptionalField[];
  };
  appUrl: {
    status: "provided" | "missing";
    value: string | null;
    source: string | null;
    summary: string;
  };
  diagnostics: SupabaseBrowserAuthReadiness & {
    appUrlPresent: boolean;
  };
};

const SUPABASE_URL_KEYS = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"] as const;
const SUPABASE_PUBLISHABLE_KEYS = [
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
] as const;
const SUPABASE_SERVICE_KEYS = ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"] as const;
const APP_URL_KEYS = ["NEXT_PUBLIC_APP_URL", "APP_URL"] as const;

function readFirst(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) {
      return {
        key,
        value
      };
    }
  }

  return {
    key: null,
    value: null
  };
}

export function getSupabaseEnv(): SupabaseEnvState {
  const url = readFirst(SUPABASE_URL_KEYS);
  const publishableKey = readFirst(SUPABASE_PUBLISHABLE_KEYS);
  const serviceRoleKey = readFirst(SUPABASE_SERVICE_KEYS);
  const missing: MissingField[] = [];

  if (!url.value) {
    missing.push("url");
  }

  if (!publishableKey.value) {
    missing.push("publishableKey");
  }

  return {
    status: missing.length === 0 ? "available" : "unavailable",
    url: url.value,
    publishableKey: publishableKey.value,
    serviceRoleKey: serviceRoleKey.value,
    aliases: {
      urlKey: url.key,
      publishableKeyKey: publishableKey.key,
      serviceRoleKeyKey: serviceRoleKey.key
    },
    missing
  };
}

export function getSupabaseBrowserEnv(): SupabaseBrowserEnvState {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || null;
  const selectedKey = anonKey || publishableKey || null;
  const keySource = anonKey ? "anon" : publishableKey ? "publishable" : null;
  const diagnostics = getSupabaseBrowserAuthReadiness();
  const missing: Array<"url" | "publicKey"> = [];

  if (!diagnostics.supabaseUrlPresent) {
    missing.push("url");
  }

  if (!diagnostics.browserAuthReady && !selectedKey) {
    missing.push("publicKey");
  }

  return {
    status: diagnostics.browserAuthReady ? "available" : "unavailable",
    url,
    publishableKey: selectedKey,
    keySource,
    diagnostics,
    missing
  };
}

export function getSupabaseBrowserAuthReadiness(): SupabaseBrowserAuthReadiness {
  const supabaseUrlPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
  const supabaseAnonKeyPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());
  const supabasePublishableKeyPresent = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  );

  return {
    supabaseUrlPresent,
    supabaseAnonKeyPresent,
    supabasePublishableKeyPresent,
    browserAuthReady:
      supabaseUrlPresent && (supabaseAnonKeyPresent || supabasePublishableKeyPresent)
  };
}

export function isSupabaseConfigured() {
  return getSupabaseEnv().status === "available";
}

export function isSupabaseAdminConfigured() {
  const env = getSupabaseEnv();
  return env.status === "available" && Boolean(env.serviceRoleKey);
}

export function getSupabaseEnvironmentReport(): SupabaseEnvironmentReport {
  const env = getSupabaseEnv();
  const browserEnv = getSupabaseBrowserEnv();
  const browserAuth = getSupabaseBrowserAuthReadiness();
  const appUrl = readFirst(APP_URL_KEYS);

  return {
    publicAuth: {
      status: browserAuth.browserAuthReady ? "ready" : "unavailable",
      summary:
        browserAuth.browserAuthReady
          ? "公开 Auth 配置完整，可用于 Web 登录、SSR Auth 和 RLS 下的私有 History。"
          : "公开 Auth 配置缺失，匿名主流程仍可用，但登录、私有 History 和 magic link 回调无法联调。",
      missing: browserAuth.browserAuthReady ? [] : ["url", "publishableKey"]
    },
    privateHistory: {
      status: env.status === "available" ? "ready" : "unavailable",
      summary:
        env.status === "available"
          ? "私有 History / Detail 可走 authenticated session + RLS。"
          : "当前环境无法进入私有 History / Detail 联调。"
    },
    trustedServerOperations: {
      status: env.serviceRoleKey ? "ready" : "limited",
      summary: env.serviceRoleKey
        ? "可信 server-side 维护路径可用，可执行 backfill、受控数据修复或管理脚本。"
        : "未配置 service role。普通登录和私有 History 不受影响，但受控 backfill / 维护脚本暂不可用。",
      missing: env.serviceRoleKey ? [] : ["serviceRoleKey"]
    },
    appUrl: {
      status: appUrl.value ? "provided" : "missing",
      value: appUrl.value,
      source: appUrl.key,
      summary: appUrl.value
        ? `当前声明的应用域名为 ${appUrl.value}。请确保它与 Supabase 的 Site URL / Redirect URLs 一致。`
        : "未提供应用域名提示。staging 联调时请手动确认 Supabase 控制台中的 Site URL / Redirect URLs 与部署域名一致。"
    },
    diagnostics: {
      supabaseUrlPresent: browserAuth.supabaseUrlPresent,
      supabaseAnonKeyPresent: browserAuth.supabaseAnonKeyPresent,
      supabasePublishableKeyPresent: browserAuth.supabasePublishableKeyPresent,
      appUrlPresent: Boolean(appUrl.value),
      browserAuthReady: browserAuth.browserAuthReady
    }
  };
}
