export const generationFailureCategories = [
  "timeout",
  "unavailable",
  "invalid_output",
  "schema_error",
  "unknown"
] as const;

export type GenerationFailureCategory = (typeof generationFailureCategories)[number];

export const generationResponseFormatModes = [
  "json_schema",
  "json_object",
  "none"
] as const;

export type GenerationResponseFormatMode = (typeof generationResponseFormatModes)[number];

export const generationPersistenceStates = [
  "saved",
  "skipped",
  "failed",
  "not_attempted",
  "unknown"
] as const;

export type GenerationPersistenceState = (typeof generationPersistenceStates)[number];

export type GenerationDebugMeta = {
  requestId: string;
  requestStarted: boolean;
  responseReceived: boolean;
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

export type GenerationDebugDetails = Omit<GenerationDebugMeta, "requestId" | "persisted">;

export type ApiResponseMeta = {
  debug?: GenerationDebugMeta;
};

export type ApiErrorCode = GenerationFailureCategory | "validation_error";

export type ApiErrorPayload = {
  message: string;
  issues?: string[];
  code?: ApiErrorCode;
  meta?: ApiResponseMeta;
};

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  meta?: ApiResponseMeta;
};

export type ApiErrorResponse = {
  success: false;
  error: ApiErrorPayload;
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function isGenerationFailureCategory(
  value: string | null | undefined
): value is GenerationFailureCategory {
  return generationFailureCategories.includes(value as GenerationFailureCategory);
}

export function createGenerationDebugMeta(
  overrides: Partial<GenerationDebugMeta> = {}
): GenerationDebugMeta {
  return {
    requestId: "not-started",
    requestStarted: false,
    responseReceived: false,
    errorCategory: null,
    persisted: "not_attempted",
    providerRequestStarted: false,
    providerResponded: false,
    providerHttpStatus: null,
    providerErrorType: null,
    providerErrorCode: null,
    responseFormatMode: "none",
    schemaAttemptCount: 0,
    timedOut: false,
    ...overrides
  };
}

export function createGenerationDebugDetails(
  overrides: Partial<GenerationDebugDetails> = {}
): GenerationDebugDetails {
  const {
    requestId: _requestId,
    persisted: _persisted,
    ...details
  } = createGenerationDebugMeta(overrides);

  return details;
}
