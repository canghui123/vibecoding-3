import assert from "node:assert/strict";
import test from "node:test";

import { fetchHistoryDetail } from "@/features/history/history-api";

test("fetchHistoryDetail converts request failures into a safe error state", async () => {
  const originalFetch = global.fetch;
  global.fetch = (async () => {
    throw new Error("network down");
  }) as typeof fetch;

  try {
    const result = await fetchHistoryDetail("11111111-1111-1111-1111-111111111111");
    assert.equal(result.status, "error");
    assert.equal(result.item, null);
  } finally {
    global.fetch = originalFetch;
  }
});
