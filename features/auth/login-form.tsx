"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import { buildAuthConfirmRedirectUrl } from "@/lib/auth/redirects";
import { accessFeedback } from "@/lib/constants/access-feedback";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type LoginFormProps = {
  isSupabaseAvailable: boolean;
  nextPath: string;
};

export function LoginForm({ isSupabaseAvailable, nextPath }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const initialStatusMessage = useMemo(() => {
    const code = searchParams.get("status");

    if (code === "error") {
      return accessFeedback.login.callbackError;
    }

    if (code === "unavailable") {
      return accessFeedback.login.unavailableInline;
    }

    return null;
  }, [searchParams]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isSupabaseAvailable) {
      setStatus("error");
      setMessage(accessFeedback.login.submitUnavailable);
      return;
    }

    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setStatus("error");
      setMessage(accessFeedback.login.submitUnavailable);
      return;
    }

    try {
      setStatus("sending");
      setMessage(null);
      captureBrowserEvent(analyticsEvents.loginClicked, {
        entry: "login_form",
        nextPath
      });

      const redirectTo = buildAuthConfirmRedirectUrl(nextPath, window.location.origin);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo
        }
      });

      if (error) {
        setStatus("error");
        setMessage("发送登录链接失败，请稍后再试。");
        return;
      }

      setStatus("sent");
      setMessage("登录链接已经发到你的邮箱，点开后会回到你刚才准备进入的页面。");
    } catch {
      setStatus("error");
      setMessage("发送登录链接失败，请稍后再试。");
    } finally {
      router.refresh();
    }
  }

  return (
    <GlassCard className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-foreground">邮箱魔法链接</p>
        <p className="text-sm leading-7 text-muted-foreground">
          登录后，History 会切换成你的私有记录视图。匿名生成仍然可用，但不会进入个人历史记录。
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm text-foreground">
          邮箱
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="founder@example.com"
            required
          />
        </label>

        <Button type="submit" className="w-full" disabled={status === "sending" || !email}>
          {status === "sending" ? "发送中..." : "发送登录链接"}
        </Button>
      </form>

      {initialStatusMessage ? (
        <div className="rounded-[22px] border border-amber-200/70 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
          {initialStatusMessage}
        </div>
      ) : null}

      {message ? (
        <div
          className={
            status === "error"
              ? "rounded-[22px] border border-rose-200/70 bg-rose-50/80 px-4 py-3 text-sm text-rose-900"
              : "rounded-[22px] border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900"
          }
        >
          {message}
        </div>
      ) : null}
    </GlassCard>
  );
}
