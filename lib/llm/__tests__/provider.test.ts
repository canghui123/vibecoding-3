import assert from "node:assert/strict";
import test from "node:test";

import { createOpenAICompatibleProvider } from "@/lib/llm/providers/openai-compatible";
import type { LlmStructuredResponseSchema } from "@/lib/llm/types";

const structuredSchema: LlmStructuredResponseSchema = {
  name: "debug_output",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      severity: {
        type: "string"
      }
    },
    required: ["severity"]
  }
};

test("openai-compatible provider returns unavailable when env/config is missing", async () => {
  const provider = createOpenAICompatibleProvider({
    baseUrl: null,
    apiKey: null,
    model: null
  });

  const result = await provider.generateText({
    task: "prd",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ]
  });

  assert.equal(result.status, "unavailable");
  if (result.status !== "success") {
    assert.equal(result.diagnostics.providerRequestStarted, false);
    assert.equal(result.diagnostics.responseFormatMode, "none");
  }
});

test("openai-compatible provider maps timeout into a safe provider result", async () => {
  const provider = createOpenAICompatibleProvider({
    baseUrl: "https://llm.example.com/v1",
    apiKey: "test-key",
    model: "test-model",
    timeoutMs: 5,
    fetchFn: (_url, init) =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      })
  });

  const result = await provider.generateText({
    task: "debug",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ]
  });

  assert.equal(result.status, "timeout");
  assert.equal(result.code, "llm_timeout");
  if (result.status !== "success") {
    assert.equal(result.diagnostics.timedOut, true);
    assert.equal(result.diagnostics.providerResponded, false);
  }
});

test("openai-compatible provider prefers json_schema structured output when available", async () => {
  let requestBody: Record<string, unknown> | null = null;

  const provider = createOpenAICompatibleProvider({
    baseUrl: "https://llm.example.com/v1",
    apiKey: "test-key",
    model: "test-model",
    fetchFn: async (_url, init) => {
      requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;

      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: "stop",
              message: {
                content: JSON.stringify({
                  severity: "high"
                })
              }
            }
          ]
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }
  });

  await provider.generateText({
    task: "debug",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ],
    responseSchema: structuredSchema
  });

  assert.equal(
    (requestBody?.response_format as { type?: string } | undefined)?.type,
    "json_schema"
  );
});

test("openai-compatible provider falls back to json_object when json_schema is not supported", async () => {
  const responseFormats: string[] = [];

  const provider = createOpenAICompatibleProvider({
    baseUrl: "https://llm.example.com/v1",
    apiKey: "test-key",
    model: "test-model",
    fetchFn: async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as {
        response_format?: {
          type?: string;
        };
      };

      responseFormats.push(body.response_format?.type ?? "missing");

      if (responseFormats.length === 1) {
        return new Response(
          JSON.stringify({
            error: {
              message: "json_schema unsupported"
            }
          }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      }

      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: "stop",
              message: {
                content: JSON.stringify({
                  severity: "high"
                })
              }
            }
          ]
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }
  });

  const result = await provider.generateText({
    task: "debug",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ],
    responseSchema: structuredSchema
  });

  assert.equal(result.status, "success");
  assert.deepEqual(responseFormats, ["json_schema", "json_object"]);
  if (result.status === "success") {
    assert.equal(result.diagnostics.responseFormatMode, "json_object");
    assert.equal(result.diagnostics.providerHttpStatus, 200);
  }
});

test("openai-compatible provider can force json_object mode for control testing", async () => {
  let requestBody: Record<string, unknown> | null = null;

  const provider = createOpenAICompatibleProvider({
    baseUrl: "https://llm.example.com/v1",
    apiKey: "test-key",
    model: "test-model",
    responseFormatPreference: "json_object",
    fetchFn: async (_url, init) => {
      requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;

      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: "stop",
              message: {
                content: JSON.stringify({
                  severity: "high"
                })
              }
            }
          ]
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }
  });

  const result = await provider.generateText({
    task: "debug",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ],
    responseSchema: structuredSchema
  });

  assert.equal(
    (requestBody?.response_format as { type?: string } | undefined)?.type,
    "json_object"
  );
  if (result.status === "success") {
    assert.equal(result.diagnostics.responseFormatMode, "json_object");
  }
});

test("openai-compatible provider exposes provider error details for non-ok responses", async () => {
  const provider = createOpenAICompatibleProvider({
    baseUrl: "https://llm.example.com/v1",
    apiKey: "test-key",
    model: "test-model",
    fetchFn: async () =>
      new Response(
        JSON.stringify({
          error: {
            type: "invalid_request_error",
            code: "model_not_found"
          }
        }),
        {
          status: 404,
          headers: {
            "Content-Type": "application/json"
          }
        }
      )
  });

  const result = await provider.generateText({
    task: "prd",
    messages: [
      { role: "system", content: "system" },
      { role: "user", content: "user" }
    ]
  });

  assert.equal(result.status, "error");
  if (result.status !== "success") {
    assert.equal(result.diagnostics.providerResponded, true);
    assert.equal(result.diagnostics.providerHttpStatus, 404);
    assert.equal(result.diagnostics.providerErrorType, "invalid_request_error");
    assert.equal(result.diagnostics.providerErrorCode, "model_not_found");
  }
});
