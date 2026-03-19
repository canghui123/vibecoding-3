import assert from "node:assert/strict";
import test from "node:test";

import * as debugPage from "@/app/(workspace)/debug/page";
import * as prdPage from "@/app/(workspace)/prd/page";

test("workspace pages stay dynamic so diagnostics can follow runtime env", () => {
  assert.equal(prdPage.dynamic, "force-dynamic");
  assert.equal(debugPage.dynamic, "force-dynamic");
});
