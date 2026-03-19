import type { Route } from "next";
import { redirect } from "next/navigation";

import { LoginPage } from "@/features/auth/login-page";
import { getSafeNextPath } from "@/lib/auth/redirects";
import { getSupabaseBrowserAuthReadiness, getSupabaseEnvironmentReport } from "@/lib/supabase/env";
import { isOpsPageEnabled } from "@/lib/runtime/deployment-readiness";
import { getAuthenticatedUserContext } from "@/lib/supabase/server-auth";

export const dynamic = "force-dynamic";

export default async function LoginRoute({
  searchParams
}: {
  searchParams?: Promise<{ next?: string | string[] }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const nextPath = getSafeNextPath(resolvedSearchParams?.next);
  const sessionState = await getAuthenticatedUserContext();
  const browserAuth = getSupabaseBrowserAuthReadiness();

  if (sessionState.status === "authenticated") {
    redirect(nextPath as Route);
  }

  return (
    <LoginPage
      isSupabaseAvailable={browserAuth.browserAuthReady}
      nextPath={nextPath}
      environmentReport={getSupabaseEnvironmentReport()}
      showDiagnostics={isOpsPageEnabled()}
    />
  );
}
