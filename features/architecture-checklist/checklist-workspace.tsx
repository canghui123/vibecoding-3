"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList } from "lucide-react";

import { ChecklistGroup } from "@/components/shared/checklist-group";
import { CodeBlockCard } from "@/components/shared/code-block-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { ResultCard } from "@/components/shared/result-card";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import { postJson } from "@/lib/client-api";
import { checklistInputSchema } from "@/lib/validators/checklist";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";

const projectOptions = [
  { label: "SaaS Web", value: "saas-web" },
  { label: "工具站", value: "tool-site" },
  { label: "微信小程序", value: "wechat-miniapp" },
  { label: "轻游戏", value: "mini-game" },
  { label: "落地页", value: "landing-page" }
] as const;

const defaultValues: ChecklistInput = {
  projectType: "saas-web",
  hasAuth: false,
  hasPayment: false,
  hasAI: true,
  hasDatabase: false
};

export function ChecklistWorkspace() {
  const [result, setResult] = useState<ChecklistOutput | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const { control, handleSubmit, setValue, watch } = useForm<ChecklistInput>({
    resolver: zodResolver(checklistInputSchema),
    defaultValues
  });

  const currentProjectType = watch("projectType");
  const isLoading = status === "loading" || isPending;

  async function onSubmit(values: ChecklistInput) {
    setStatus("loading");
    setErrorMessage("");
    captureBrowserEvent(analyticsEvents.startChecklistGeneration, {
      projectType: values.projectType,
      hasAuth: values.hasAuth,
      hasPayment: values.hasPayment,
      hasAI: values.hasAI,
      hasDatabase: values.hasDatabase
    });

    try {
      const data = await postJson<ChecklistInput, ChecklistOutput>("/api/checklist/generate", values);
      startTransition(() => {
        setResult(data);
        setStatus("success");
      });
      captureBrowserEvent(analyticsEvents.checklistGenerationSuccess, {
        stackCount: data.recommendedStack.length,
        riskCount: data.riskWarnings.length
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "生成架构清单时出现未知错误。";
      setErrorMessage(message);
      setStatus("error");
      captureBrowserEvent(analyticsEvents.checklistGenerationFailed, {
        reason: message
      });
    }
  }

  function fillExample() {
    setValue("projectType", "saas-web");
    setValue("hasAuth", true);
    setValue("hasPayment", false);
    setValue("hasAI", true);
    setValue("hasDatabase", true);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Architecture Checklist"
        title="不想烂尾，就先把架构和上线清单定住。"
        description="首版支持免登录直接试用。先明确项目类型、登录支付和 AI / 数据库能力，再输出推荐技术栈、目录结构、开发与上线 checklist。"
      />

      <GlassCard className="space-y-3">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">免登录试用</p>
        <p className="text-sm leading-7 text-muted-foreground">
          这一页适合还没开始写代码时先把边界定住。你可以直接试，不需要先登录；History 保留为登录后逐步开放的内测能力。
        </p>
      </GlassCard>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <GlassCard className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">配置区</h3>
            <p className="text-sm leading-7 text-muted-foreground">先把关键能力勾清楚，后面生成结果会更有边界。</p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">项目类型</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {projectOptions.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setValue("projectType", item.value)}
                    className={`rounded-[22px] px-4 py-3 text-sm font-medium transition ${
                      currentProjectType === item.value
                        ? "bg-slate-950 text-white shadow-soft"
                        : "bg-white/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {[
                { name: "hasAuth" as const, title: "是否有登录", desc: "影响用户系统、权限和历史记录策略。" },
                { name: "hasPayment" as const, title: "是否有支付", desc: "会抬高结算、额度和风控复杂度。" },
                { name: "hasAI" as const, title: "是否接 AI API", desc: "决定是否需要统一模型网关与 provider adapter。" },
                { name: "hasDatabase" as const, title: "是否需要数据库", desc: "决定是否现在就要设计持久化和查询边界。" }
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-[24px] bg-slate-900/4 px-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Controller
                    control={control}
                    name={item.name}
                    render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading ? "生成中..." : "生成架构清单"}
              </Button>
              <Button type="button" variant="secondary" onClick={fillExample}>
                填入示例
              </Button>
            </div>
          </form>
        </GlassCard>

        <div className="min-w-0">
          {status === "idle" ? (
            <EmptyState
              icon={ClipboardList}
              title="先配置你的项目边界"
              description="这里会输出推荐技术栈、目录结构、模块边界、开发与上线 checklist，以及醒目但不刺眼的风险提醒。"
            />
          ) : null}
          {isLoading ? <LoadingSkeleton /> : null}
          {status === "error" ? <ErrorState description={errorMessage} onRetry={handleSubmit(onSubmit)} /> : null}
          {status === "success" && result ? (
            <div className="space-y-4">
              <ResultCard title="推荐技术栈">
                <div className="grid gap-3">
                  {result.recommendedStack.map((item) => (
                    <div key={item.layer} className="rounded-[22px] bg-white/70 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-foreground">{item.layer}</p>
                        <span className="rounded-full bg-slate-900/5 px-3 py-1 text-xs text-muted-foreground">{item.recommendation}</span>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </ResultCard>

              <CodeBlockCard title="推荐目录结构" code={result.folderStructure} languageLabel="STRUCTURE" />

              <ResultCard title="模块边界">
                <div className="grid gap-3">
                  {result.moduleBoundaries.map((item) => (
                    <div key={item.module} className="rounded-[22px] bg-white/70 p-4">
                      <p className="text-sm font-semibold text-foreground">{item.module}</p>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.responsibility}</p>
                      <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">接口</p>
                      <p className="mt-1 text-sm leading-6 text-slate-700">{item.interfaces.join(" / ")}</p>
                    </div>
                  ))}
                </div>
              </ResultCard>

              <div className="grid gap-4 xl:grid-cols-2">
                <ChecklistGroup title="开发 Checklist" items={result.devChecklist} />
                <ChecklistGroup title="上线 Checklist" items={result.launchChecklist} />
              </div>

              <ResultCard title="风险提醒" description="这些不是阻止你上线，而是提醒你别用最痛的方式踩坑。">
                <div className="grid gap-3">
                  {result.riskWarnings.map((item) => (
                    <div
                      key={item.title}
                      className={`rounded-[22px] border px-4 py-4 ${
                        item.severity === "critical"
                          ? "border-rose-200 bg-rose-50/70"
                          : item.severity === "important"
                            ? "border-amber-200 bg-amber-50/70"
                            : "border-slate-200 bg-white/70"
                      }`}
                    >
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
                    </div>
                  ))}
                </div>
              </ResultCard>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
