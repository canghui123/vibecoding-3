import assert from "node:assert/strict";
import test from "node:test";

import { handleHistoryListRequest } from "@/app/api/history/handler";
import { GET } from "@/app/api/history/route";
import type { ApiResponse } from "@/types/api";
import type { HistoryListResponse } from "@/types/history";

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

test("history route returns a safe unavailable payload when Supabase is not configured", async () => {
  await withClearedSupabaseEnv(async () => {
    const response = await GET();
    const json = (await response.json()) as ApiResponse<HistoryListResponse>;

    assert.equal(response.status, 200);
    assert.equal(json.success, true);

    if (json.success) {
      assert.equal(json.data.status, "unavailable");
      assert.deepEqual(json.data.items, []);
    }
  });
});

test("history handler returns a safe unauthenticated payload when the user is not signed in", async () => {
  const response = await handleHistoryListRequest({
    sessionState: {
      status: "anonymous",
      user: null
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryListResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);

  if (json.success) {
    assert.equal(json.data.status, "unauthenticated");
    assert.deepEqual(json.data.items, []);
  }
});

test("history handler only queries records for the current user", async () => {
  let receivedScope:
    | {
        userId: string;
        workspaceId?: string | null;
      }
    | undefined;

  const response = await handleHistoryListRequest({
    sessionState: {
      status: "authenticated",
      user: {
        userId: "user-1",
        email: "founder@example.com",
        workspaceId: null
      }
    },
    repository: {
      listGenerationHistory: async (options) => {
        receivedScope = {
          userId: options.userId,
          workspaceId: options.workspaceId
        };

        return {
          status: "success",
          data: []
        };
      }
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryListResponse>;

  assert.deepEqual(receivedScope, {
    userId: "user-1",
    workspaceId: null
  });
  assert.equal(json.success, true);
  if (json.success) {
    assert.equal(json.data.status, "available");
  }
});
