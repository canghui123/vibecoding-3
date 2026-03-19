import type { NextRequest } from "next/server";

import { handleAuthConfirmRequest } from "@/app/auth/confirm/handler";

export async function GET(request: NextRequest) {
  return handleAuthConfirmRequest(request);
}
