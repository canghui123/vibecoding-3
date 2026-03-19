import type {
  RepositoryErrorCode,
  RepositoryFailure,
  RepositoryNotFound,
  RepositoryUnavailable
} from "@/lib/supabase/types";

const SENSITIVE_KEY_PATTERN = /(key|token|secret|authorization|cookie)/i;

function sanitizeLogValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeLogValue);
  }

  if (value && typeof value === "object") {
    return sanitizeLogPayload(value as Record<string, unknown>);
  }

  return value;
}

export function sanitizeLogPayload(payload: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [
      key,
      SENSITIVE_KEY_PATTERN.test(key) ? "[redacted]" : sanitizeLogValue(value)
    ])
  );
}

export function createUnavailableResult(
  message = "Supabase unavailable"
): RepositoryUnavailable {
  return {
    status: "unavailable",
    code: "supabase_unavailable",
    message
  };
}

export function createRepositoryError(
  code: Exclude<RepositoryErrorCode, "supabase_unavailable" | "not_found">,
  message: string
): RepositoryFailure {
  return {
    status: "error",
    code,
    message
  };
}

export function createNotFoundResult(message = "Generation not found"): RepositoryNotFound {
  return {
    status: "not_found",
    code: "not_found",
    message
  };
}

export function logServerWarning(scope: string, payload: Record<string, unknown>) {
  console.warn(`[${scope}]`, sanitizeLogPayload(payload));
}
