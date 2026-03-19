import type {
  GenerationFailureCategory,
  GenerationResponseFormatMode,
  GenerationPersistenceState
} from "@/types/api";

export type GenerationStabilityTool = "prd" | "debug";

export type GenerationStabilitySnapshot = {
  tool: GenerationStabilityTool;
  lastResult: "success" | "error";
  updatedAt: string;
  requestId: string;
  errorCategory: GenerationFailureCategory | null;
  persisted: GenerationPersistenceState;
  providerRequestStarted: boolean;
  providerResponded: boolean;
  providerHttpStatus: number | null;
  providerErrorType: string | null;
  providerErrorCode: string | null;
  responseFormatMode: GenerationResponseFormatMode;
  schemaAttemptCount: number;
  timedOut: boolean;
};

const STORAGE_KEY_PREFIX = "vibe-coding.link-stability";

function getStorageKey(tool: GenerationStabilityTool) {
  return `${STORAGE_KEY_PREFIX}.${tool}`;
}

export function saveGenerationStabilitySnapshot(
  snapshot: GenerationStabilitySnapshot
) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(snapshot.tool), JSON.stringify(snapshot));
}

export function readGenerationStabilitySnapshot(
  tool: GenerationStabilityTool
): GenerationStabilitySnapshot | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(getStorageKey(tool));

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<GenerationStabilitySnapshot>;

    if (!parsed.tool || !parsed.lastResult || !parsed.updatedAt || !parsed.requestId) {
      return null;
    }

    return {
      tool: parsed.tool,
      lastResult: parsed.lastResult,
      updatedAt: parsed.updatedAt,
      requestId: parsed.requestId,
      errorCategory: parsed.errorCategory ?? null,
      persisted: parsed.persisted ?? "unknown",
      providerRequestStarted: parsed.providerRequestStarted ?? false,
      providerResponded: parsed.providerResponded ?? false,
      providerHttpStatus: parsed.providerHttpStatus ?? null,
      providerErrorType: parsed.providerErrorType ?? null,
      providerErrorCode: parsed.providerErrorCode ?? null,
      responseFormatMode: parsed.responseFormatMode ?? "none",
      schemaAttemptCount: parsed.schemaAttemptCount ?? 0,
      timedOut: parsed.timedOut ?? false
    };
  } catch {
    return null;
  }
}
