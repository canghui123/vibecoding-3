"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import { getSafeNextPath } from "@/lib/auth/redirects";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SessionState } from "@/types/auth";

type AuthStatusProps = {
  sessionState: SessionState;
};

function formatEmail(email: string | null) {
  if (!email) {
    return "已登录";
  }

  if (email.length <= 24) {
    return email;
  }

  return `${email.slice(0, 10)}...${email.slice(-10)}`;
}

export function AuthStatus({ sessionState }: AuthStatusProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    try {
      setIsSigningOut(true);
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (sessionState.status === "authenticated") {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden rounded-full bg-slate-900/5 px-3 py-1 text-xs text-muted-foreground lg:inline-flex">
          {formatEmail(sessionState.user.email)}
        </span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            void handleSignOut();
          }}
          disabled={isSigningOut}
        >
          {isSigningOut ? "退出中..." : "退出"}
        </Button>
      </div>
    );
  }

  if (sessionState.status === "unavailable") {
    return (
      <span className="hidden rounded-full bg-slate-900/5 px-3 py-1 text-xs text-muted-foreground md:inline-flex">
        Auth 未配置
      </span>
    );
  }

  const nextPath = getSafeNextPath(pathname, "/history");

  return (
    <Button asChild variant="secondary" size="sm">
      <Link
        href={`/login?next=${encodeURIComponent(nextPath)}`}
        onClick={() => {
          captureBrowserEvent(analyticsEvents.loginClicked, {
            entry: "topbar",
            nextPath
          });
        }}
      >
        登录看 History
      </Link>
    </Button>
  );
}
