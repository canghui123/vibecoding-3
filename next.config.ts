import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  async rewrites() {
    const proxyPath = process.env.NEXT_PUBLIC_POSTHOG_PROXY_PATH?.trim();

    if (!proxyPath) {
      return [];
    }

    const normalizedProxyPath =
      `${proxyPath.startsWith("/") ? "" : "/"}${proxyPath}`.replace(/\/+$/, "") || null;

    if (!normalizedProxyPath || normalizedProxyPath === "/") {
      return [];
    }

    const upstream =
      (process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com").replace(/\/+$/, "");

    return [
      {
        source: `${normalizedProxyPath}/static/:path*`,
        destination: `${upstream}/static/:path*`
      },
      {
        source: `${normalizedProxyPath}/:path*`,
        destination: `${upstream}/:path*`
      }
    ];
  }
};

export default nextConfig;
