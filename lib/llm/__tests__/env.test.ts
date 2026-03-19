import assert from "node:assert/strict";
import test from "node:test";

import { getLlmEnv, isLlmConfigured } from "@/lib/llm/env";

const envKeys = [
  "LLM_BASE_URL",
  "LLM_API_KEY",
  "LLM_MODEL",
  "LLM_TIMEOUT_MS",
  "LLM_RESPONSE_FORMAT_MODE"
] as const;

async function withClearedLlmEnv(run: () => void | Promise<void>) {
  const previous = new Map<string, string | undefined>();

  for (const key of envKeys) {
    previous.set(key, process.env[key]);
    delete process.env[key];
  }

  try {
    await run();
  } finally {
    for (const key of envKeys) {
      const value = previous.get(key);
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

test("isLlmConfigured returns false when required env is missing", async () => {
  await withClearedLlmEnv(() => {
    const env = getLlmEnv();

    assert.equal(isLlmConfigured(), false);
    assert.equal(env.status, "unavailable");
    assert.equal(env.baseUrl, null);
    assert.equal(env.apiKey, null);
    assert.equal(env.model, null);
  });
});

test("llm env uses a safer default timeout and accepts explicit override", async () => {
  await withClearedLlmEnv(() => {
    process.env.LLM_BASE_URL = "https://llm.example.com/v1";
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "test-model";

    const env = getLlmEnv();

    assert.equal(env.timeoutMs, 35000);
    assert.equal(env.responseFormatPreference, "auto");

    process.env.LLM_TIMEOUT_MS = "42000";
    process.env.LLM_RESPONSE_FORMAT_MODE = "json_object";

    const overriddenEnv = getLlmEnv();
    assert.equal(overriddenEnv.timeoutMs, 42000);
    assert.equal(overriddenEnv.responseFormatPreference, "json_object");
  });
});
