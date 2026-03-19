import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";

import { createLlmGateway } from "@/lib/llm/client";
import type { LlmProvider } from "@/lib/llm/types";

const exampleSchema = z.object({
  title: z.string(),
  items: z.array(z.string())
});

test("gateway returns unavailable when no provider configuration is available", async () => {
  const gateway = createLlmGateway({
    provider: {
      providerName: "test-provider",
      generateText: async () => ({
        status: "unavailable",
        code: "llm_unavailable",
        message: "unavailable",
        retryable: false,
        provider: "test-provider",
        model: null,
        diagnostics: {
          providerRequestStarted: false,
          providerResponded: false,
          providerHttpStatus: null,
          providerErrorType: null,
          providerErrorCode: null,
          responseFormatMode: "none",
          timedOut: false
        }
      })
    }
  });

  const result = await gateway.generateObject({
    task: "prd",
    schema: exampleSchema,
    prompt: {
      system: "system",
      user: "user"
    }
  });

  assert.equal(result.status, "unavailable");
  if (result.status !== "success") {
    assert.equal(result.diagnostics.schemaAttemptCount, 1);
  }
});

test("gateway retries once when model output is invalid JSON and succeeds on repair", async () => {
  let callCount = 0;

  const provider: LlmProvider = {
    providerName: "test-provider",
    generateText: async () => {
      callCount += 1;

      if (callCount === 1) {
        return {
        status: "success",
        content: '{"title": "first", "items": ',
        provider: "test-provider",
        model: "test-model",
        finishReason: "stop",
        diagnostics: {
          providerRequestStarted: true,
          providerResponded: true,
          providerHttpStatus: 200,
          providerErrorType: null,
          providerErrorCode: null,
          responseFormatMode: "json_schema",
          timedOut: false
        }
      };
      }

      return {
        status: "success",
        content: JSON.stringify({
          title: "fixed",
          items: ["a", "b"]
        }),
        provider: "test-provider",
        model: "test-model",
        finishReason: "stop",
        diagnostics: {
          providerRequestStarted: true,
          providerResponded: true,
          providerHttpStatus: 200,
          providerErrorType: null,
          providerErrorCode: null,
          responseFormatMode: "json_object",
          timedOut: false
        }
      };
    }
  };

  const gateway = createLlmGateway({
    provider
  });

  const result = await gateway.generateObject({
    task: "checklist",
    schema: exampleSchema,
    prompt: {
      system: "system",
      user: "user"
    }
  });

  assert.equal(result.status, "success");
  if (result.status === "success") {
    assert.equal(result.data.title, "fixed");
    assert.equal(callCount, 2);
    assert.equal(result.diagnostics.schemaAttemptCount, 2);
  }
});

test("gateway classifies schema mismatch separately from invalid JSON", async () => {
  const provider: LlmProvider = {
    providerName: "test-provider",
    generateText: async () => ({
      status: "success",
      content: JSON.stringify({
        title: 123,
        items: "wrong"
      }),
      provider: "test-provider",
      model: "test-model",
      finishReason: "stop",
      diagnostics: {
        providerRequestStarted: true,
        providerResponded: true,
        providerHttpStatus: 200,
        providerErrorType: null,
        providerErrorCode: null,
        responseFormatMode: "json_schema",
        timedOut: false
      }
    })
  };

  const gateway = createLlmGateway({
    provider
  });

  const result = await gateway.generateObject({
    task: "prd",
    schema: exampleSchema,
    prompt: {
      system: "system",
      user: "user"
    }
  });

  assert.equal(result.status, "error");
  if (result.status !== "success") {
    assert.equal(result.code, "llm_schema_error");
    assert.equal(result.diagnostics.schemaAttemptCount, 2);
  }
});
