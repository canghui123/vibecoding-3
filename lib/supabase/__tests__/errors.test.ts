import assert from "node:assert/strict";
import test from "node:test";

import { sanitizeLogPayload } from "@/lib/supabase/errors";

test("server-side log sanitizer redacts keys, tokens, cookies, and nested auth material", () => {
  const sanitized = sanitizeLogPayload({
    apiKey: "sk-secret",
    cookie: "session=abc",
    nested: {
      authorization: "Bearer token",
      plain: "safe"
    }
  });

  assert.deepEqual(sanitized, {
    apiKey: "[redacted]",
    cookie: "[redacted]",
    nested: {
      authorization: "[redacted]",
      plain: "safe"
    }
  });
});
