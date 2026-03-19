import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { getAuthenticatedUserContext } from "@/lib/supabase/server-auth";

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const sessionState = await getAuthenticatedUserContext();

  return <AppShell sessionState={sessionState}>{children}</AppShell>;
}
