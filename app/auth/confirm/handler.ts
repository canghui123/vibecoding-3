import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { buildLoginRedirectUrl, buildPostAuthSuccessPath, getSafeNextPath } from "@/lib/auth/redirects";
import { createSupabaseRouteHandlerAuthClient } from "@/lib/supabase/server-auth";

export async function handleAuthConfirmRequest(request: NextRequest) {
  const url = new URL(request.url);
  const nextPath = getSafeNextPath(url.searchParams.get("next"));
  const response = NextResponse.redirect(new URL(buildPostAuthSuccessPath(nextPath), request.url));
  const supabase = createSupabaseRouteHandlerAuthClient(request, response);

  if (!supabase) {
    return NextResponse.redirect(buildLoginRedirectUrl(request.url, "unavailable", nextPath));
  }

  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash
    });

    if (!error) {
      return response;
    }
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return response;
    }
  }

  return NextResponse.redirect(buildLoginRedirectUrl(request.url, "error", nextPath));
}
