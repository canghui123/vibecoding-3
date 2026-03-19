import type { ReactNode } from "react";

import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Topbar } from "@/components/layout/topbar";
import type { SessionState } from "@/types/auth";

export function AppShell({
  children,
  sessionState
}: {
  children: ReactNode;
  sessionState: SessionState;
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 px-4 py-6 lg:px-6 xl:px-8">
      <SidebarNav />
      <div className="min-w-0 flex-1">
        <Topbar sessionState={sessionState} />
        <main>{children}</main>
      </div>
    </div>
  );
}
