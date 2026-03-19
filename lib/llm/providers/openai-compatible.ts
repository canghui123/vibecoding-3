import { getLlmEnv } from "@/lib/llm/env";
import type {
  LlmMessage,
  LlmProvider,
  LlmProviderDiagnostics,
  LlmProviderResult,
  LlmResponseFormatMode,
  LlmStructuredResponseSchema,
  LlmTask
} from "@/lib/llm/types";

type OpenAICompatibleProviderOptions = {
  baseUrl?: string | null;
  apiKey?: string | null;
  model?: string | null;
  timeoutMs?: number;
  responseFormatPreference?: "auto" | "json_schema" | "json_object";
  fetchFn?: typeof fetch;
};

type OpenAICompatibleResponse = {
  choices?: Array<{
    finish_reason?: string | null;
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
};

type OpenAICompatibleErrorResponse = {
  error?: {
    type?: string | null;
    code?: string | number | null;
  };
};

type OpenAICompatibleResponseFormat =
  | {
      type: "json_object";
    }
  | {
      type: "json_schema";
      json_schema: {
        name: string;
        strict: boolean;
        schema: Record<string, unknown>;
      };
    };

type OpenAICompatibleRequestBody = {
  model: string;
  temperature: number;
  response_format: OpenAICompatibleResponseFormat;
  messages: LlmMessage[];
};

function normalizeBaseUrl(value: string) {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

function extractContent(content: OpenAICompatibleResponse["choices"]) {
  const choice = content?.[0];
  const messageContent = choice?.message?.content;

  if (typeof messageContent === "string") {
    return {
      text: messageContent,
      finishReason: choice?.finish_reason ?? null
    };
  }

  if (Array.isArray(messageContent)) {
    const text = messageContent
      .map((item) => item.text ?? "")
      .join("")
      .trim();

    return {
      text,
      finishReason: choice?.finish_reason ?? null
    };
  }

  return {
    text: "",
    finishReason: choice?.finish_reason ?? null
  };
}

function createUnavailableResult(): LlmProviderResult {
  return {
    status: "unavailable",
    code: "llm_unavailable",
    message: "LLM provider is unavailable.",
    retryable: false,
    provider: "openai-compatible",
    model: null,
    diagnostics: createDiagnostics()
  };
}

function createDiagnostics(
  overrides: Partial<LlmProviderDiagnostics> = {}
): LlmProviderDiagnostics {
  return {
    providerRequestStarted: false,
    providerResponded: false,
    providerHttpStatus: null,
    providerErrorType: null,
    providerErrorCode: null,
    responseFormatMode: "none",
    timedOut: false,
    ...overrides
  };
}

function createTimeoutResult(
  model: string | null,
  diagnostics: LlmProviderDiagnostics
): LlmProviderResult {
  return {
    status: "timeout",
    code: "llm_timeout",
    message: "LLM request timed out.",
    retryable: true,
    provider: "openai-compatible",
    model,
    diagnostics
  };
}

function createErrorResult(
  model: string | null,
  message: string,
  retryable: boolean,
  code: "llm_provider_error" | "llm_invalid_response" = "llm_provider_error",
  diagnostics: LlmProviderDiagnostics = createDiagnostics()
): LlmProviderResult {
  return {
    status: "error",
    code,
    message,
    retryable,
    provider: "openai-compatible",
    model,
    diagnostics
  };
}

function buildResponseFormats(
  responseSchema?: LlmStructuredResponseSchema,
  preference: "auto" | "json_schema" | "json_object" = "auto"
) {
  if (preference === "json_object") {
    return [{ type: "json_object" as const }];
  }

  if (preference === "json_schema" && responseSchema) {
    return [
      {
        type: "json_schema" as const,
        json_schema: {
          name: responseSchema.name,
          strict: responseSchema.strict ?? true,
          schema: responseSchema.schema
        }
      }
    ];
  }

  if (!responseSchema) {
    return [{ type: "json_object" as const }];
  }

  return [
    {
      type: "json_schema" as const,
      json_schema: {
        name: responseSchema.name,
        strict: responseSchema.strict ?? true,
        schema: responseSchema.schema
      }
    },
    {
      type: "json_object" as const
    }
  ];
}

function shouldFallbackFromJsonSchema(status: number) {
  return status === 400 || status === 404 || status === 415 || status === 422;
}

function isRetryableStatus(status: number) {
  return status === 408 || status === 409 || status === 429 || status >= 500;
}

function toResponseFormatMode(
  responseFormat: OpenAICompatibleResponseFormat | undefined
): LlmResponseFormatMode {
  if (!responseFormat) {
    return "none";
  }

  return responseFormat.type;
}

async function readProviderErrorDetails(response: Response) {
  try {
    const payload = (await response.clone().json()) as OpenAICompatibleErrorResponse;

    return {
      providerErrorType: payload.error?.type ?? null,
      providerErrorCode:
        payload.error?.code === null || payload.error?.code === undefined
          ? null
          : String(payload.error.code)
    };
  } catch {
    return {
      providerErrorType: null,
      providerErrorCode: null
    };
  }
}

export function createOpenAICompatibleProvider(
  options: OpenAICompatibleProviderOptions = {}
): LlmProvider {
  const env = getLlmEnv();
  const baseUrl = options.baseUrl ?? env.baseUrl;
  const apiKey = options.apiKey ?? env.apiKey;
  const model = options.model ?? env.model;
  const timeoutMs = options.timeoutMs ?? env.timeoutMs;
  const responseFormatPreference =
    options.responseFormatPreference ?? env.responseFormatPreference;
  const fetchFn = options.fetchFn ?? fetch;

  async function generateText({
    task,
    messages,
    temperature = 0.2,
    responseSchema
  }: {
    task: LlmTask;
    messages: LlmMessage[];
    temperature?: number;
    responseSchema?: LlmStructuredResponseSchema;
  }): Promise<LlmProviderResult> {
    if (!baseUrl || !apiKey || !model) {
      return createUnavailableResult();
    }

    const responseFormats = buildResponseFormats(responseSchema, responseFormatPreference);

    for (let index = 0; index < responseFormats.length; index += 1) {
      const responseFormat = responseFormats[index];
      const responseFormatMode = toResponseFormatMode(responseFormat);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const requestBody: OpenAICompatibleRequestBody = {
          model,
          temperature,
          response_format: responseFormat,
          messages
        };

        const response = await fetchFn(`${normalizeBaseUrl(baseUrl)}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        if (!response.ok) {
          const providerErrorDetails = await readProviderErrorDetails(response);

          if (
            responseFormat.type === "json_schema"
            && index < responseFormats.length - 1
            && shouldFallbackFromJsonSchema(response.status)
          ) {
            continue;
          }

          return createErrorResult(
            model,
            `LLM provider returned HTTP ${response.status} for ${task}.`,
            isRetryableStatus(response.status),
            "llm_provider_error",
            createDiagnostics({
              providerRequestStarted: true,
              providerResponded: true,
              providerHttpStatus: response.status,
              providerErrorType: providerErrorDetails.providerErrorType,
              providerErrorCode: providerErrorDetails.providerErrorCode,
              responseFormatMode
            })
          );
        }

        const json = (await response.json()) as OpenAICompatibleResponse;
        const extracted = extractContent(json.choices);

        if (!extracted.text) {
          return createErrorResult(
            model,
            "LLM provider returned an empty response.",
            false,
            "llm_invalid_response",
            createDiagnostics({
              providerRequestStarted: true,
              providerResponded: true,
              providerHttpStatus: response.status,
              providerErrorType: "empty_content",
              responseFormatMode
            })
          );
        }

        return {
          status: "success",
          content: extracted.text,
          provider: "openai-compatible",
          model,
          finishReason: extracted.finishReason,
          diagnostics: createDiagnostics({
            providerRequestStarted: true,
            providerResponded: true,
            providerHttpStatus: response.status,
            responseFormatMode
          })
        };
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return createTimeoutResult(
            model,
            createDiagnostics({
              providerRequestStarted: true,
              providerResponded: false,
              providerErrorType: "AbortError",
              responseFormatMode,
              timedOut: true
            })
          );
        }

        return createErrorResult(
          model,
          "LLM request failed.",
          true,
          "llm_provider_error",
          createDiagnostics({
            providerRequestStarted: true,
            providerResponded: false,
            providerErrorType: error instanceof Error ? error.name : "unknown_error",
            responseFormatMode
          })
        );
      } finally {
        clearTimeout(timer);
      }
    }

    return createErrorResult(model, "LLM request failed.", true);
  }

  return {
    providerName: "openai-compatible",
    generateText
  };
}
