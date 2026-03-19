import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

test("staging smoke-check template covers core pre-production checks", () => {
  const script = readFileSync(
    join(process.cwd(), "scripts/staging/run-smoke-checks.template.sh"),
    "utf8"
  );

  assert.match(script, /Landing/);
  assert.match(script, /\/ops/);
  assert.match(script, /\/login/);
  assert.match(script, /\/api\/history/);
  assert.match(script, /\/api\/prd\/generate/);
  assert.match(script, /verify-auth-history-isolation\.template\.sh/);
});
