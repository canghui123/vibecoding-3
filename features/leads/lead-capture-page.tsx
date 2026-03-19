"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import { postJson } from "@/lib/client-api";
import { leadCaptureSchema } from "@/lib/validators/lead";
import type { LeadCaptureInput, LeadCaptureOutput } from "@/types/lead";

const defaultValues: LeadCaptureInput = {
  name: "",
  contact: "",
  problem: "",
  source: "website"
};

type LeadCapturePageProps = {
  source?: string;
};

export function LeadCapturePage({ source = "website" }: LeadCapturePageProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<LeadCaptureInput>({
    resolver: zodResolver(leadCaptureSchema),
    defaultValues: {
      ...defaultValues,
      source
    }
  });

  async function onSubmit(values: LeadCaptureInput) {
    setStatus("submitting");
    setServerMessage(null);

    try {
      const result = await postJson<LeadCaptureInput, LeadCaptureOutput>("/api/leads", {
        ...values,
        source
      });

      setStatus("success");
      setServerMessage(result.message);
      captureBrowserEvent(analyticsEvents.clickPrimaryCta, {
        placement: "lead_capture_submit",
        source
      });
      reset({
        ...defaultValues,
        source
      });
    } catch (error) {
      setStatus("error");
      setServerMessage(error instanceof Error ? error.message : "提交失败，请稍后再试。");
    }
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 py-10 lg:px-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_420px]">
        <GlassCard className="space-y-6 p-8 lg:p-10">
          <SectionHeader
            eyebrow="内测资格"
            title="留下联系方式，获取内测资格 / 模板包 / 后续通知"
            description="你可以先继续试用。如果你希望获取更完整模板、后续能力更新通知，或者内测支持，可以先留下联系方式。"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "免登录先试",
                description: "不用等邮箱登录先跑通主流程。"
              },
              {
                title: "优先收问题",
                description: "你最卡的地方，会直接影响下一轮优化。"
              },
              {
                title: "内测优先通知",
                description: "后续新能力会优先邀请已留资用户。"
              }
            ].map((item) => (
              <div key={item.title} className="rounded-[24px] bg-slate-900/4 px-4 py-4">
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 px-4 py-4 text-sm leading-7 text-slate-700">
            <p>建议你先直接试用：</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href="/prd">立即试用 PRD 翻译器</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/debug">立即试用 Debug 救急站</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/checklist">试试架构清单</Link>
              </Button>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">留下联系方式</p>
            <p className="text-sm leading-7 text-muted-foreground">
              字段尽量短，方便你在小红书点进来后 30 秒内完成。
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <input type="hidden" value={source} {...register("source")} />

            <label className="grid gap-2 text-sm text-foreground">
              称呼
              <Input placeholder="怎么称呼你" {...register("name")} />
              {errors.name ? <span className="text-xs text-rose-600">{errors.name.message}</span> : null}
            </label>

            <label className="grid gap-2 text-sm text-foreground">
              联系方式（微信或邮箱）
              <Input placeholder="微信号或邮箱" {...register("contact")} />
              {errors.contact ? <span className="text-xs text-rose-600">{errors.contact.message}</span> : null}
            </label>

            <label className="grid gap-2 text-sm text-foreground">
              你最想解决的问题
              <Textarea
                rows={5}
                placeholder="比如：我不会把产品想法说清楚；报错一多就不知道先改哪里；想上线但怕架构不稳。"
                {...register("problem")}
              />
              {errors.problem ? <span className="text-xs text-rose-600">{errors.problem.message}</span> : null}
            </label>

            <Button type="submit" className="w-full" disabled={status === "submitting"}>
              {status === "submitting" ? "提交中..." : "提交并获取内测信息"}
            </Button>
          </form>

          {serverMessage ? (
            <div
              className={
                status === "error"
                  ? "rounded-[22px] border border-rose-200/70 bg-rose-50/80 px-4 py-3 text-sm text-rose-900"
                  : "rounded-[22px] border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900"
              }
            >
              {serverMessage}
            </div>
          ) : null}
        </GlassCard>
      </div>
    </div>
  );
}
