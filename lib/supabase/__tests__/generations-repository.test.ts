import assert from "node:assert/strict";
import test from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";

import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import type { SaveGenerationInput } from "@/lib/supabase/types";

const envKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY"
] as const;

async function withClearedSupabaseEnv(run: () => void | Promise<void>) {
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

const exampleRecord: SaveGenerationInput = {
  type: "prd",
  title: "测试 PRD",
  summary: "测试摘要",
  preview: "测试预览",
  tags: ["Web"],
  inputPayload: {
    rawIdea: "测试"
  },
  outputPayload: {
    summary: "测试摘要"
  },
  userId: null,
  workspaceId: null
};

test("repository returns unavailable instead of throwing when Supabase is not configured", async () => {
  await withClearedSupabaseEnv(async () => {
    const repository = createGenerationsRepository();

    const saveResult = await repository.saveGeneration(exampleRecord);
    const listResult = await repository.listGenerationHistory();
    const detailResult = await repository.getGenerationById("missing-id");

    assert.equal(saveResult.status, "unavailable");
    assert.equal(listResult.status, "unavailable");
    assert.equal(detailResult.status, "unavailable");
  });
});

test("getGenerationById returns not_found when the record does not exist", async () => {
  const fakeClient = {
    from() {
      return {
        select() {
          return {
            eq() {
              return this;
            },
            maybeSingle() {
              return {
                returns: async () => ({
                  data: null,
                  error: null
                })
              };
            }
          };
        }
      };
    }
  } as unknown as SupabaseClient;

  const repository = createGenerationsRepository({
    adminClient: fakeClient,
    publicClient: null
  });

  const result = await repository.getGenerationById("11111111-1111-1111-1111-111111111111", {
    userId: "user-1",
    workspaceId: null
  });

  assert.equal(result.status, "not_found");
});

test("listGenerationHistory scopes the query to the current user", async () => {
  const eqCalls: Array<{ column: string; value: string }> = [];

  const fakeClient = {
    from() {
      return {
        select() {
          return {
            eq(column: string, value: string) {
              eqCalls.push({
                column,
                value
              });

              return this;
            },
            order() {
              return this;
            },
            limit() {
              return this;
            },
            returns: async () => ({
              data: [],
              error: null
            })
          };
        }
      };
    }
  } as unknown as SupabaseClient;

  const repository = createGenerationsRepository({
    adminClient: fakeClient,
    publicClient: null
  });

  const result = await repository.listGenerationHistory({
    userId: "user-9",
    workspaceId: null
  });

  assert.equal(result.status, "success");
  assert.equal(eqCalls.some((call) => call.column === "user_id" && call.value === "user-9"), true);
});
