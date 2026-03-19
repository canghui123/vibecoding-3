import {
  createGenerationDebugDetails,
  type GenerationFailureCategory
} from "@/types/api";
import type {
  LlmGatewayFailureCode,
  LlmGatewayResult,
  LlmTask
} from "@/lib/llm/types";

const taskLabels: Record<LlmTask, string> = {
  prd: "PRD 生成",
  debug: "报错分析",
  checklist: "架构清单生成"
};

export function getGenerationFailureCategory(
  code: LlmGatewayFailureCode | "unknown"
): GenerationFailureCategory {
  switch (code) {
    case "llm_timeout":
      return "timeout";
    case "llm_unavailable":
    case "llm_provider_error":
      return "unavailable";
    case "llm_invalid_output":
    case "llm_invalid_response":
      return "invalid_output";
    case "llm_schema_error":
      return "schema_error";
    default:
      return "unknown";
  }
}

export function getLlmUserFacingMessage(task: LlmTask, code: LlmGatewayFailureCode) {
  const label = taskLabels[task];
  const category = getGenerationFailureCategory(code);

  switch (category) {
    case "unavailable":
      return `${label} 当前没接上模型服务，请稍后再试。`;
    case "timeout":
      return `${label} 响应超时了，建议稍后再试一次。`;
    case "invalid_output":
      return `${label} 这次返回的结果格式不稳定，请再试一次。`;
    case "schema_error":
      return `${label} 这次结果结构不完整，请再试一次。`;
    case "unknown":
    default:
      return `${label} 暂时不可用，请稍后再试。`;
  }
}

export function buildGenerationDebugDetailsFromLlmResult<T>(
  result: LlmGatewayResult<T>
) {
  const diagnostics = {
    providerRequestStarted: false,
    providerResponded: false,
    providerHttpStatus: null,
    providerErrorType: null,
    providerErrorCode: null,
    responseFormatMode: "none" as const,
    schemaAttemptCount: 0,
    timedOut: false,
    ...("diagnostics" in result ? result.diagnostics : {})
  };

  if (result.status === "success") {
    return createGenerationDebugDetails({
      requestStarted: true,
      responseReceived: true,
      errorCategory: null,
      providerRequestStarted: diagnostics.providerRequestStarted,
      providerResponded: diagnostics.providerResponded,
      providerHttpStatus: diagnostics.providerHttpStatus,
      providerErrorType: diagnostics.providerErrorType,
      providerErrorCode: diagnostics.providerErrorCode,
      responseFormatMode: diagnostics.responseFormatMode,
      schemaAttemptCount: diagnostics.schemaAttemptCount,
      timedOut: diagnostics.timedOut
    });
  }

  return createGenerationDebugDetails({
    requestStarted: true,
    responseReceived: diagnostics.providerResponded,
    errorCategory: getGenerationFailureCategory(result.code),
    providerRequestStarted: diagnostics.providerRequestStarted,
    providerResponded: diagnostics.providerResponded,
    providerHttpStatus: diagnostics.providerHttpStatus,
    providerErrorType: diagnostics.providerErrorType,
    providerErrorCode: diagnostics.providerErrorCode,
    responseFormatMode: diagnostics.responseFormatMode,
    schemaAttemptCount: diagnostics.schemaAttemptCount,
    timedOut: diagnostics.timedOut
  });
}
