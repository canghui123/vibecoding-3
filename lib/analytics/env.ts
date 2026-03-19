const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

export type PostHogEnvironmentState = {
  status: "available" | "unavailable";
  mode: "direct" | "proxy";
  key: string | null;
  host: string;
  apiHost: string;
  proxyPath: string | null;
  missing: Array<"key">;
};

function readValue(key: string) {
  const value = process.env[key]?.trim();
  return value && value.length > 0 ? value : null;
}

function normalizeProxyPath(value: string | null) {
  if (!value) {
    return null;
  }

  const normalized = `${value.startsWith("/") ? "" : "/"}${value}`.replace(/\/+$/, "");
  return normalized === "/" ? null : normalized;
}

export function getPostHogEnvironment(): PostHogEnvironmentState {
  const key = readValue("NEXT_PUBLIC_POSTHOG_KEY");
  const host = readValue("NEXT_PUBLIC_POSTHOG_HOST") ?? DEFAULT_POSTHOG_HOST;
  const proxyPath = normalizeProxyPath(readValue("NEXT_PUBLIC_POSTHOG_PROXY_PATH"));
  const missing: Array<"key"> = [];

  if (!key) {
    missing.push("key");
  }

  return {
    status: key ? "available" : "unavailable",
    mode: proxyPath ? "proxy" : "direct",
    key,
    host,
    apiHost: proxyPath ?? host,
    proxyPath,
    missing
  };
}

export function isPostHogConfigured() {
  return getPostHogEnvironment().status === "available";
}

export function getPostHogProxyRewrites() {
  const env = getPostHogEnvironment();

  if (env.mode !== "proxy" || !env.proxyPath) {
    return [];
  }

  const upstream = env.host.replace(/\/+$/, "");

  return [
    {
      source: `${env.proxyPath}/static/:path*`,
      destination: `${upstream}/static/:path*`
    },
    {
      source: `${env.proxyPath}/:path*`,
      destination: `${upstream}/:path*`
    }
  ];
}
