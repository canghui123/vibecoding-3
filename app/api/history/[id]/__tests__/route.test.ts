import assert from "node:assert/strict";
import test from "node:test";

import { handleHistoryDetailRequest } from "@/app/api/history/[id]/handler";
import type { PersistedGenerationDetail } from "@/lib/supabase/types";
import type { ApiResponse } from "@/types/api";
import type { HistoryDetailResponse } from "@/types/history";

const exampleDetail: PersistedGenerationDetail = {
  id: "11111111-1111-1111-1111-111111111111",
  type: "prd",
  title: "示例详情",
  summary: "这是摘要",
  preview: "这是预览",
  tags: ["Web"],
  createdAt: "2026-03-18T10:00:00.000Z",
  inputPayload: {
    rawIdea: "test"
  },
  outputPayload: {
    summary: "这是摘要"
  },
  userId: null,
  workspaceId: null
};

test("detail route returns unavailable payload safely", async () => {
  const response = await handleHistoryDetailRequest("id-1", {
    sessionState: {
      status: "authenticated",
      user: {
        userId: "user-1",
        email: "founder@example.com",
        workspaceId: null
      }
    },
    repository: {
      getGenerationById: async () => ({
        status: "unavailable",
        code: "supabase_unavailable",
        message: "Supabase unavailable"
      })
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  if (json.success) {
    assert.equal(json.data.status, "unavailable");
    assert.equal(json.data.item, null);
  }
});

test("detail route returns not_found payload safely", async () => {
  let receivedScope:
    | {
        userId: string;
        workspaceId?: string | null;
      }
    | undefined;

  const response = await handleHistoryDetailRequest("id-2", {
    sessionState: {
      status: "authenticated",
      user: {
        userId: "user-1",
        email: "founder@example.com",
        workspaceId: null
      }
    },
    repository: {
      getGenerationById: async (_id, scope) => {
        receivedScope = {
          userId: scope.userId,
          workspaceId: scope.workspaceId
        };

        return {
          status: "not_found",
          code: "not_found",
          message: "not found"
        };
      }
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  assert.deepEqual(receivedScope, {
    userId: "user-1",
    workspaceId: null
  });
  if (json.success) {
    assert.equal(json.data.status, "not_found");
    assert.equal(json.data.item, null);
  }
});

test("detail route returns error payload safely", async () => {
  const response = await handleHistoryDetailRequest("id-3", {
    sessionState: {
      status: "authenticated",
      user: {
        userId: "user-1",
        email: "founder@example.com",
        workspaceId: null
      }
    },
    repository: {
      getGenerationById: async () => ({
        status: "error",
        code: "query_failed",
        message: "query failed"
      })
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  if (json.success) {
    assert.equal(json.data.status, "error");
    assert.equal(json.data.item, null);
  }
});

test("detail route returns success payload safely", async () => {
  const response = await handleHistoryDetailRequest("id-4", {
    sessionState: {
      status: "authenticated",
      user: {
        userId: "user-1",
        email: "founder@example.com",
        workspaceId: null
      }
    },
    repository: {
      getGenerationById: async () => ({
        status: "success",
        data: exampleDetail
      })
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  if (json.success) {
    assert.equal(json.data.status, "success");
    assert.equal(json.data.item?.id, exampleDetail.id);
  }
});

test("detail route returns unauthenticated payload safely", async () => {
  const response = await handleHistoryDetailRequest("id-5", {
    sessionState: {
      status: "anonymous",
      user: null
    }
  });

  const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

  assert.equal(response.status, 200);
  assert.equal(json.success, true);
  if (json.success) {
    assert.equal(json.data.status, "unauthenticated");
    assert.equal(json.data.item, null);
  }
});
