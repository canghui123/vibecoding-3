import type { z } from "zod";

import { createOpenAICompatibleProvider } from "@/lib/llm/providers/openai-compatible";
import type {
  GenerateObjectOptions,
  LlmGateway,
  LlmGatewayDiagnostics,
  LlmMessage,
  LlmGatewayResult,
  LlmGatewayFailure,
  LlmProvider,
  LlmProviderFailure,
  LlmTask
} from "@/lib/llm/types";
import { logServerWarning } from "@/lib/supabase/errors";

type LlmGatewayOptions = {
  provider?: LlmProvider;
  logger?: (payload: Record<string, unknown>) => void;
};

type JsonLike = Record<string, unknown>;

function summarizeZodIssues(error: z.ZodError) {
  return error.issues
    .slice(0, 6)
    .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
    .join("; ");
}

function extractJsonCandidate(raw: string) {
  const trimmed = raw.trim();

  if (trimmed.startsWith("```")) {
    const withoutFence = trimmed
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    return withoutFence.trim();
  }

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function parseJsonObject(raw: string) {
  const candidate = extractJsonCandidate(raw);
  return JSON.parse(candidate) as JsonLike;
}

function buildRepairPrompt(task: LlmTask, reason: string) {
  return [
    `你刚才为 ${task} 任务返回的 JSON 不合法或不符合 schema。`,
    "请不要解释，不要输出 Markdown，不要加代码块。",
    "请基于上一次的语义，直接返回一个完整、合法、可被 JSON.parse 解析的 JSON 对象。",
    `需要修复的问题：${reason}`
  ].join("\n");
}

function buildGatewayDiagnostics(
  diagnostics: LlmProviderFailure["diagnostics"],
  schemaAttemptCount: number
): LlmGatewayDiagnostics {
  return {
    ...diagnostics,
    schemaAttemptCount
  };
}

function mapProviderFailure(
  failure: LlmProviderFailure,
  attempts: number,
  schemaAttemptCount: number
): LlmGatewayFailure {
  return {
    ...failure,
    attempts,
    diagnostics: buildGatewayDiagnostics(failure.diagnostics, schemaAttemptCount)
  };
}

export function createLlmGateway(options: LlmGatewayOptions = {}): LlmGateway {
  const provider = options.provider ?? createOpenAICompatibleProvider();
  const logger =
    options.logger ??
    ((payload: Record<string, unknown>) => {
      logServerWarning("llm.gateway", payload);
    });

  async function callProviderWithRetry(
    task: LlmTask,
    messages: LlmMessage[],
    temperature: number,
    maxAttempts: number,
    responseSchema?: GenerateObjectOptions<unknown>["responseSchema"]
  ) {
    let attempts = 0;

    while (attempts < maxAttempts) {
      attempts += 1;

      const result = await provider.generateText({
        task,
        messages,
        temperature,
        responseSchema
      });

      if (result.status === "success") {
        return {
          result,
          attempts
        };
      }

      logger({
        task,
        provider: result.provider,
        model: result.model,
        code: result.code,
        attempt: attempts,
        retryable: result.retryable
      });

      if (!result.retryable || attempts >= maxAttempts) {
        return {
          result,
          attempts
        };
      }
    }

    return {
      result: {
        status: "error" as const,
        code: "llm_provider_error" as const,
        message: "LLM request failed.",
        retryable: false,
        provider: provider.providerName,
        model: null,
        diagnostics: {
          providerRequestStarted: false,
          providerResponded: false,
          providerHttpStatus: null,
          providerErrorType: null,
          providerErrorCode: null,
          responseFormatMode: "none" as const,
          timedOut: false
        }
      },
      attempts
    };
  }

  async function generateObject<T>({
    task,
    schema,
    prompt,
    responseSchema,
    temperature = 0.2,
    maxTransportAttempts = 2,
    maxSchemaAttempts = 2
  }: GenerateObjectOptions<T>): Promise<LlmGatewayResult<T>> {
    const baseMessages: LlmMessage[] = [
      {
        role: "system" as const,
        content: prompt.system
      },
      {
        role: "user" as const,
        content: prompt.user
      }
    ];

    let messages: LlmMessage[] = [...baseMessages];
    let totalAttempts = 0;

    for (let schemaAttempt = 1; schemaAttempt <= maxSchemaAttempts; schemaAttempt += 1) {
      const providerCall = await callProviderWithRetry(
        task,
        messages,
        temperature,
        maxTransportAttempts,
        responseSchema
      );
      totalAttempts += providerCall.attempts;

      if (providerCall.result.status !== "success") {
        return mapProviderFailure(providerCall.result, totalAttempts, schemaAttempt);
      }

      try {
        const parsed = parseJsonObject(providerCall.result.content);
        const validated = schema.safeParse(parsed);

        if (validated.success) {
          return {
            status: "success",
            data: validated.data,
            raw: providerCall.result.content,
            attempts: totalAttempts,
            provider: providerCall.result.provider,
            model: providerCall.result.model,
            diagnostics: buildGatewayDiagnostics(providerCall.result.diagnostics, schemaAttempt)
          };
        }

        const issueSummary = summarizeZodIssues(validated.error);

        logger({
          task,
          provider: providerCall.result.provider,
          model: providerCall.result.model,
          code: "llm_schema_error",
          attempt: totalAttempts,
          schemaAttempt,
          issueSummary
        });

        if (schemaAttempt >= maxSchemaAttempts) {
          return {
            status: "error",
            code: "llm_schema_error",
            message: "LLM output did not match the required schema.",
            retryable: false,
            attempts: totalAttempts,
            provider: providerCall.result.provider,
            model: providerCall.result.model,
            diagnostics: buildGatewayDiagnostics(providerCall.result.diagnostics, schemaAttempt)
          };
        }

        messages = [
          ...baseMessages,
          {
            role: "assistant",
            content: providerCall.result.content
          },
          {
            role: "user",
            content: buildRepairPrompt(task, issueSummary)
          }
        ];
      } catch {
        logger({
          task,
          provider: providerCall.result.provider,
          model: providerCall.result.model,
          code: "llm_invalid_output",
          attempt: totalAttempts,
          schemaAttempt,
          issueSummary: "json_parse_failed"
        });

        if (schemaAttempt >= maxSchemaAttempts) {
          return {
            status: "error",
            code: "llm_invalid_output",
            message: "LLM output was not valid JSON.",
            retryable: false,
            attempts: totalAttempts,
            provider: providerCall.result.provider,
            model: providerCall.result.model,
            diagnostics: buildGatewayDiagnostics(providerCall.result.diagnostics, schemaAttempt)
          };
        }

        messages = [
          ...baseMessages,
          {
            role: "assistant",
            content: providerCall.result.content
          },
          {
            role: "user",
            content: buildRepairPrompt(task, "json_parse_failed")
          }
        ];
      }
    }

    return {
      status: "error",
      code: "llm_invalid_output",
      message: "LLM output could not be repaired.",
      retryable: false,
      attempts: totalAttempts,
      provider: provider.providerName,
      model: null,
      diagnostics: {
        providerRequestStarted: false,
        providerResponded: false,
        providerHttpStatus: null,
        providerErrorType: null,
        providerErrorCode: null,
        responseFormatMode: "none" as const,
        timedOut: false,
        schemaAttemptCount: maxSchemaAttempts
      }
    };
  }

  return {
    generateObject
  };
}
