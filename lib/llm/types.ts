import type { z } from "zod";

export type LlmTask = "prd" | "debug" | "checklist";

export type LlmMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmResponseFormatMode = "json_schema" | "json_object" | "none";

export type LlmStructuredResponseSchema = {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
};

export type LlmProviderDiagnostics = {
  providerRequestStarted: boolean;
  providerResponded: boolean;
  providerHttpStatus: number | null;
  providerErrorType: string | null;
  providerErrorCode: string | null;
  responseFormatMode: LlmResponseFormatMode;
  timedOut: boolean;
};

export type LlmGatewayDiagnostics = LlmProviderDiagnostics & {
  schemaAttemptCount: number;
};

export type LlmProviderFailureCode =
  | "llm_unavailable"
  | "llm_timeout"
  | "llm_provider_error"
  | "llm_invalid_response";

export type LlmProviderSuccess = {
  status: "success";
  content: string;
  provider: string;
  model: string;
  finishReason: string | null;
  diagnostics: LlmProviderDiagnostics;
};

export type LlmProviderFailure = {
  status: "unavailable" | "timeout" | "error";
  code: LlmProviderFailureCode;
  message: string;
  retryable: boolean;
  provider: string;
  model: string | null;
  diagnostics: LlmProviderDiagnostics;
};

export type LlmProviderResult = LlmProviderSuccess | LlmProviderFailure;

export type LlmProvider = {
  providerName: string;
  generateText: (options: {
    task: LlmTask;
    messages: LlmMessage[];
    temperature?: number;
    responseSchema?: LlmStructuredResponseSchema;
  }) => Promise<LlmProviderResult>;
};

export type LlmGatewayFailureCode =
  | "llm_unavailable"
  | "llm_timeout"
  | "llm_provider_error"
  | "llm_invalid_response"
  | "llm_invalid_output"
  | "llm_schema_error";

export type LlmGatewaySuccess<T> = {
  status: "success";
  data: T;
  raw: string;
  attempts: number;
  provider: string;
  model: string;
  diagnostics: LlmGatewayDiagnostics;
};

export type LlmGatewayFailure = {
  status: "unavailable" | "timeout" | "error";
  code: LlmGatewayFailureCode;
  message: string;
  retryable: boolean;
  attempts: number;
  provider: string;
  model: string | null;
  diagnostics: LlmGatewayDiagnostics;
};

export type LlmGatewayResult<T> = LlmGatewaySuccess<T> | LlmGatewayFailure;

export type GenerateObjectOptions<T> = {
  task: LlmTask;
  schema: z.ZodType<T>;
  prompt: {
    system: string;
    user: string;
  };
  responseSchema?: LlmStructuredResponseSchema;
  temperature?: number;
  maxTransportAttempts?: number;
  maxSchemaAttempts?: number;
};

export type LlmGateway = {
  generateObject: <T>(options: GenerateObjectOptions<T>) => Promise<LlmGatewayResult<T>>;
};
