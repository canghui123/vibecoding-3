const SENSITIVE_KEY_PATTERN = /(key|token|secret|authorization|cookie|prompt)/i;

type MonitoringContext = Record<string, unknown>;
type SanitizableSentryEvent = {
  request?: {
    headers?: Record<string, string> | undefined;
    data?: unknown;
  };
  extra?: Record<string, unknown> | null;
};

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === "object") {
    return sanitizeMonitoringContext(value as MonitoringContext);
  }

  return value;
}

export function sanitizeMonitoringContext(context: MonitoringContext): MonitoringContext {
  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => [
      key,
      SENSITIVE_KEY_PATTERN.test(key) ? "[redacted]" : sanitizeValue(value)
    ])
  );
}

function sanitizeRequestHeaders(headers: Record<string, string> | undefined) {
  if (!headers) {
    return headers;
  }

  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [
      key,
      SENSITIVE_KEY_PATTERN.test(key) ? "[redacted]" : value
    ])
  );
}

export function sanitizeSentryEvent<T extends SanitizableSentryEvent>(event: T, hint?: { originalException?: unknown }) {
  const sanitized: T = {
    ...event,
    request: event.request
      ? {
          ...event.request,
          headers: sanitizeRequestHeaders(event.request.headers as Record<string, string> | undefined),
          data: typeof event.request.data === "string" ? "[redacted]" : event.request.data
        }
      : undefined,
    extra: event.extra ? sanitizeMonitoringContext(event.extra as MonitoringContext) : event.extra
  } as T;

  if (hint?.originalException && typeof hint.originalException === "object") {
    sanitized.extra = {
      ...sanitized.extra,
      originalException: "[redacted]"
    };
  }

  return sanitized;
}

export function getSentryDsn() {
  return process.env.SENTRY_DSN?.trim() || process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || null;
}

export function getPublicSentryDsn() {
  return process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || null;
}

export function isSentryConfigured() {
  return Boolean(getSentryDsn());
}

export async function captureServerException(
  scope: string,
  error: unknown,
  context: MonitoringContext = {}
) {
  if (!isSentryConfigured()) {
    return;
  }

  const Sentry = await import("@sentry/nextjs");

  Sentry.withScope((sentryScope) => {
    sentryScope.setTag("scope", scope);
    sentryScope.setContext("details", sanitizeMonitoringContext(context));
    Sentry.captureException(error instanceof Error ? error : new Error("Unknown server error"));
  });
}

export async function captureServerMessage(
  scope: string,
  message: string,
  context: MonitoringContext = {}
) {
  if (!isSentryConfigured()) {
    return;
  }

  const Sentry = await import("@sentry/nextjs");

  Sentry.withScope((sentryScope) => {
    sentryScope.setTag("scope", scope);
    sentryScope.setContext("details", sanitizeMonitoringContext(context));
    Sentry.captureMessage(message, "warning");
  });
}
