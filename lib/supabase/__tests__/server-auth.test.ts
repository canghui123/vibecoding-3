import assert from "node:assert/strict";
import test from "node:test";

import {
  createGenerationPersistenceContext,
  createHistoryQueryScope,
  getAuthenticatedUserContext
} from "@/lib/supabase/server-auth";

test("getAuthenticatedUserContext returns authenticated context when a verified user exists", async () => {
  const result = await getAuthenticatedUserContext({
    client: {
      auth: {
        getUser: async () => ({
          data: {
            user: {
              id: "user-1",
              email: "founder@example.com"
            }
          },
          error: null
        })
      }
    }
  });

  assert.equal(result.status, "authenticated");
  if (result.status === "authenticated") {
    assert.equal(result.user.userId, "user-1");
    assert.equal(result.user.email, "founder@example.com");
  }
});

test("getAuthenticatedUserContext returns anonymous when there is no logged-in user", async () => {
  const result = await getAuthenticatedUserContext({
    client: {
      auth: {
        getUser: async () => ({
          data: {
            user: null
          },
          error: null
        })
      }
    }
  });

  assert.equal(result.status, "anonymous");
});

test("getAuthenticatedUserContext returns unavailable when Supabase auth client is not available", async () => {
  const result = await getAuthenticatedUserContext({
    client: null
  });

  assert.equal(result.status, "unavailable");
});

test("auth helpers derive persistence and history scope from session state safely", () => {
  const authenticated = {
    status: "authenticated" as const,
    user: {
      userId: "user-2",
      email: "builder@example.com",
      workspaceId: null
    }
  };

  const persistenceContext = createGenerationPersistenceContext(authenticated);
  const historyScope = createHistoryQueryScope(authenticated);

  assert.equal(persistenceContext.mode, "authenticated");
  assert.equal(persistenceContext.userId, "user-2");
  assert.equal(historyScope.status, "authenticated");
  assert.equal(historyScope.userId, "user-2");

  const anonymousScope = createHistoryQueryScope({
    status: "anonymous",
    user: null
  });

  assert.equal(anonymousScope.status, "anonymous");
  assert.equal(anonymousScope.userId, null);
});
