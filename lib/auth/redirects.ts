export function getSafeNextPath(
  value: string | string[] | null | undefined,
  fallback = "/history"
) {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  return candidate;
}

function readConfiguredAppUrl() {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_URL?.trim() || null;

  if (!configured) {
    return null;
  }

  try {
    return new URL(configured).toString();
  } catch {
    return null;
  }
}

export function buildPostAuthSuccessPath(nextPath: string) {
  const url = new URL(nextPath, "https://app.local");
  url.searchParams.set("auth", "success");
  return `${url.pathname}${url.search}${url.hash}`;
}

export function buildLoginRedirectUrl(
  requestUrl: string,
  status: "error" | "unavailable",
  nextPath: string
) {
  const url = new URL("/login", requestUrl);
  url.searchParams.set("status", status);
  url.searchParams.set("next", nextPath);
  return url;
}

export function buildAuthConfirmRedirectUrl(nextPath: string, runtimeOrigin?: string) {
  const baseUrl = readConfiguredAppUrl() ?? runtimeOrigin ?? "http://localhost:3000";
  const url = new URL("/auth/confirm", baseUrl);
  url.searchParams.set("next", getSafeNextPath(nextPath));
  return url.toString();
}
