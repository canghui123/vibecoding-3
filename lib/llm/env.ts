type MissingField = "baseUrl" | "apiKey" | "model";
export type LlmResponseFormatPreference = "auto" | "json_schema" | "json_object";

export type LlmEnvState = {
  status: "available" | "unavailable";
  baseUrl: string | null;
  apiKey: string | null;
  model: string | null;
  timeoutMs: number;
  responseFormatPreference: LlmResponseFormatPreference;
  missing: MissingField[];
  aliases: {
    baseUrlKey: string | null;
    apiKeyKey: string | null;
    modelKey: string | null;
    timeoutKey: string | null;
    responseFormatPreferenceKey: string | null;
  };
};

const LLM_BASE_URL_KEYS = ["LLM_BASE_URL"] as const;
const LLM_API_KEY_KEYS = ["LLM_API_KEY"] as const;
const LLM_MODEL_KEYS = ["LLM_MODEL"] as const;
const LLM_TIMEOUT_KEYS = ["LLM_TIMEOUT_MS"] as const;
const LLM_RESPONSE_FORMAT_MODE_KEYS = ["LLM_RESPONSE_FORMAT_MODE"] as const;
const DEFAULT_TIMEOUT_MS = 35_000;

function readFirst(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return {
        key,
        value
      };
    }
  }

  return {
    key: null,
    value: null
  };
}

function parseTimeout(value: string | null) {
  if (!value) {
    return DEFAULT_TIMEOUT_MS;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS;
}

function parseResponseFormatPreference(value: string | null): LlmResponseFormatPreference {
  if (value === "json_schema" || value === "json_object") {
    return value;
  }

  return "auto";
}

export function getLlmEnv(): LlmEnvState {
  const baseUrl = readFirst(LLM_BASE_URL_KEYS);
  const apiKey = readFirst(LLM_API_KEY_KEYS);
  const model = readFirst(LLM_MODEL_KEYS);
  const timeout = readFirst(LLM_TIMEOUT_KEYS);
  const responseFormatPreference = readFirst(LLM_RESPONSE_FORMAT_MODE_KEYS);
  const missing: MissingField[] = [];

  if (!baseUrl.value) {
    missing.push("baseUrl");
  }

  if (!apiKey.value) {
    missing.push("apiKey");
  }

  if (!model.value) {
    missing.push("model");
  }

  return {
    status: missing.length === 0 ? "available" : "unavailable",
    baseUrl: baseUrl.value,
    apiKey: apiKey.value,
    model: model.value,
    timeoutMs: parseTimeout(timeout.value),
    responseFormatPreference: parseResponseFormatPreference(responseFormatPreference.value),
    missing,
    aliases: {
      baseUrlKey: baseUrl.key,
      apiKeyKey: apiKey.key,
      modelKey: model.key,
      timeoutKey: timeout.key,
      responseFormatPreferenceKey: responseFormatPreference.key
    }
  };
}

export function isLlmConfigured() {
  return getLlmEnv().status === "available";
}
