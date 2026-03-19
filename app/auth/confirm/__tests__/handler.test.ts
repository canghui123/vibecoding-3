import assert from "node:assert/strict";
import test from "node:test";

import { NextRequest } from "next/server";

import { handleAuthConfirmRequest } from "@/app/auth/confirm/handler";

test("auth confirm redirects back to the safe next path when Supabase auth is unavailable", async () => {
  const request = new NextRequest("https://app.example.com/auth/confirm?next=/history");
  const response = await handleAuthConfirmRequest(request);

  assert.equal(response.headers.get("location"), "https://app.example.com/login?status=unavailable&next=%2Fhistory");
});
