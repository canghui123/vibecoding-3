"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Lightbulb } from "lucide-react";

import { AutoResizeTextarea } from "@/components/shared/auto-resize-textarea";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import { GenerationDebugSummary } from "@/components/shared/generation-debug-summary";
import { GenerationFailureState } from "@/components/shared/generation-failure-state";
import { GlassCard } from "@/components/shared/glass-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { PromptBlock } from "@/components/shared/prompt-block";
import { ResultCard } from "@/components/shared/result-card";
import { ResultTabs } from "@/components/shared/result-tabs";
import { SectionHeader } from "@/components/shared/section-header";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import {
  ApiRequestError,
  isAbortLikeError,
  postJsonWithMeta
} from "@/lib/client-api";
import { saveGenerationStabilitySnapshot } from "@/lib/generation/link-stability";
import { prdInputSchema } from "@/lib/validators/prd";
import {
  createGenerationDebugMeta,
  type GenerationDebugMeta,
  type GenerationFailureCategory
} from "@/types/api";
import type { PrdInput, PrdOutput } from "@/types/prd";

const platformOptions = [
  { label: "Web", value: "web" },
  { label: "小程序", value: "miniapp" },
  { label: "H5", value: "h5" },
  { label: "游戏", value: "game" }
] as const;

const audienceOptions = [
  { label: "小白", value: "beginner" },
  { label: "OPC", value: "opc" },
  { label: "有产品经验", value: "experienced" }
] as const;

const styleOptions = [
  { label: "简版", value: "lite" },
  { label: "专业版", value: "professional" },
  { label: "Codex 版", value: "codex" }
] as const;

const defaultValues: PrdInput = {
  rawIdea: "",
  platform: "web",
  audienceLevel: "beginner",
  monetization: true,
  outputStyle: "professional"
};

function buildPrdCopy(result: PrdOutput) {
  return [
    "# 项目概述",
    result.summary,
    "",
    "# 用户画像",
    ...result.userPersona.map((persona) => `- ${persona.name}：${persona.description}`),
    "",
    "# 功能模块",
    ...result.features.map((item) => `- [${item.priority}] ${item.title}：${item.description}`),
    "",
    "# 页面清单",
    ...result.pages.map((page) => `- ${page.name}：${page.purpose}`),
    "",
    "# 数据模型草案",
    ...result.dataModels.map((model) => `- ${model.name}：${model.fields.join(" / ")}`),
    "",
    "# 用户流程",
    ...result.userFlows.map((flow) => `- ${flow.title}：${flow.steps.join(" -> ")}`)
  ].join("\n");
}

function buildAcceptanceCopy(result: PrdOutput) {
  return result.acceptanceCriteria.map((item, index) => `${index + 1}. ${item}`).join("\n");
}

function buildPlanCopy(result: PrdOutput) {
  return result.implementationPlan
    .map((item) => `${item.phase}\n目标：${item.objective}\n交付：${item.deliverables.map((detail) => `- ${detail}`).join("\n")}`)
    .join("\n\n");
}

type PrdWorkspaceProps = {
  showDiagnostics?: boolean;
  initialFailure?: {
    message: string;
    category: GenerationFailureCategory;
    debugMeta: GenerationDebugMeta;
  };
};

function createRequestId(prefix: "prd" | "debug") {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}`;
}

const defaultDebugMeta: GenerationDebugMeta = createGenerationDebugMeta();

export function PrdWorkspace({
  showDiagnostics = false,
  initialFailure
}: PrdWorkspaceProps) {
  const [result, setResult] = useState<PrdOutput | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">(
    initialFailure ? "error" : "idle"
  );
  const [errorMessage, setErrorMessage] = useState(initialFailure?.message ?? "");
  const [errorCategory, setErrorCategory] = useState<GenerationFailureCategory>(
    initialFailure?.category ?? "unknown"
  );
  const [debugMeta, setDebugMeta] = useState<GenerationDebugMeta>(
    initialFailure?.debugMeta ? createGenerationDebugMeta(initialFailure.debugMeta) : defaultDebugMeta
  );
  const [isPending, startTransition] = useTransition();
  const requestSequenceRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const form = useForm<PrdInput>({
    resolver: zodResolver(prdInputSchema),
    defaultValues
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = form;

  const isLoading = status === "loading" || isPending;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  async function onSubmit(values: PrdInput) {
    if (isLoading) {
      return;
    }

    const requestId = createRequestId("prd");
    requestSequenceRef.current += 1;
    const requestSequence = requestSequenceRef.current;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("loading");
    setErrorMessage("");
    setErrorCategory("unknown");
    setDebugMeta(
      createGenerationDebugMeta({
        requestId,
        requestStarted: true
      })
    );
    captureBrowserEvent(analyticsEvents.startPrdGeneration, {
      platform: values.platform,
      audienceLevel: values.audienceLevel,
      outputStyle: values.outputStyle,
      monetization: values.monetization
    });

    try {
      const response = await postJsonWithMeta<PrdInput, PrdOutput>("/api/prd/generate", values, {
        signal: controller.signal
      });

      if (requestSequenceRef.current !== requestSequence) {
        return;
      }

      const nextDebugMeta = createGenerationDebugMeta(
        response.meta?.debug ?? {
          requestId,
          requestStarted: true,
          responseReceived: true,
          persisted: "unknown"
        }
      );

      startTransition(() => {
        setResult(response.data);
        setStatus("success");
      });
      setDebugMeta(nextDebugMeta);
      saveGenerationStabilitySnapshot({
        tool: "prd",
        lastResult: "success",
        updatedAt: new Date().toISOString(),
        requestId: nextDebugMeta.requestId,
        errorCategory: null,
        persisted: nextDebugMeta.persisted,
        providerRequestStarted: nextDebugMeta.providerRequestStarted,
        providerResponded: nextDebugMeta.providerResponded,
        providerHttpStatus: nextDebugMeta.providerHttpStatus,
        providerErrorType: nextDebugMeta.providerErrorType,
        providerErrorCode: nextDebugMeta.providerErrorCode,
        responseFormatMode: nextDebugMeta.responseFormatMode,
        schemaAttemptCount: nextDebugMeta.schemaAttemptCount,
        timedOut: nextDebugMeta.timedOut
      });
      captureBrowserEvent(analyticsEvents.prdGenerationSuccess, {
        featureCount: response.data.features.length,
        pageCount: response.data.pages.length,
        persisted: nextDebugMeta.persisted
      });
    } catch (error) {
      if (isAbortLikeError(error)) {
        return;
      }

      if (requestSequenceRef.current !== requestSequence) {
        return;
      }

      const apiError =
        error instanceof ApiRequestError
          ? error
          : new ApiRequestError("生成 PRD 时出现未知错误。", {
              code: "unknown",
              receivedResponse: false
            });
      const category =
        apiError.code === "validation_error" ? "unknown" : apiError.code;
      const nextDebugMeta = createGenerationDebugMeta(
        apiError.meta?.debug ?? {
          requestId,
          requestStarted: true,
          responseReceived: apiError.receivedResponse,
          errorCategory: category,
          persisted: "not_attempted"
        }
      );
      const message = apiError.message;

      setErrorMessage(message);
      setErrorCategory(category);
      setStatus("error");
      setDebugMeta(nextDebugMeta);
      saveGenerationStabilitySnapshot({
        tool: "prd",
        lastResult: "error",
        updatedAt: new Date().toISOString(),
        requestId: nextDebugMeta.requestId,
        errorCategory: nextDebugMeta.errorCategory,
        persisted: nextDebugMeta.persisted,
        providerRequestStarted: nextDebugMeta.providerRequestStarted,
        providerResponded: nextDebugMeta.providerResponded,
        providerHttpStatus: nextDebugMeta.providerHttpStatus,
        providerErrorType: nextDebugMeta.providerErrorType,
        providerErrorCode: nextDebugMeta.providerErrorCode,
        responseFormatMode: nextDebugMeta.responseFormatMode,
        schemaAttemptCount: nextDebugMeta.schemaAttemptCount,
        timedOut: nextDebugMeta.timedOut
      });
      captureBrowserEvent(analyticsEvents.prdGenerationFailed, {
        reason: message,
        errorCategory: category
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }

  function fillExample() {
    setValue(
      "rawIdea",
      "我想做一个面向小红书场景的 Vibe Coding 辅助工具，帮助不会写 PRD、看不懂报错、担心上线翻车的人更稳地用 AI 做产品。"
    );
    setValue("platform", "web");
    setValue("audienceLevel", "opc");
    setValue("monetization", true);
    setValue("outputStyle", "professional");
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="PRD Translator"
        title="先把产品想法翻译成 AI 真能执行的说明。"
        description="首版支持免登录直接试用。输入你的想法，系统会整理出结构化 PRD、验收标准、可复制 Prompt 和分阶段开发计划。"
      />

      <GlassCard className="space-y-3">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">免登录试用</p>
        <p className="text-sm leading-7 text-muted-foreground">
          这一页是首版主试用入口之一。你可以直接生成结果，不需要先登录；History 和更深的协作能力会在后续内测中逐步开放。
        </p>
      </GlassCard>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <GlassCard className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">输入区</h3>
            <p className="text-sm leading-7 text-muted-foreground">越具体越好，但不需要一开始就会写标准 PRD。</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">产品想法</label>
              <AutoResizeTextarea
                placeholder="比如：我想做一个帮独立开发者把需求说明、报错和上线清单整理好的工具..."
                {...register("rawIdea")}
              />
              {errors.rawIdea ? <p className="text-xs text-rose-600">{errors.rawIdea.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">目标平台</label>
              <Controller
                control={control}
                name="platform"
                render={({ field }) => <SegmentedControl options={platformOptions} value={field.value} onChange={field.onChange} />}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">用户类型</label>
              <Controller
                control={control}
                name="audienceLevel"
                render={({ field }) => <SegmentedControl options={audienceOptions} value={field.value} onChange={field.onChange} />}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">输出风格</label>
              <Controller
                control={control}
                name="outputStyle"
                render={({ field }) => <SegmentedControl options={styleOptions} value={field.value} onChange={field.onChange} />}
              />
            </div>

            <div className="flex items-center justify-between rounded-[24px] bg-slate-900/4 px-4 py-4">
              <div>
                <p className="text-sm font-medium text-foreground">是否考虑变现</p>
                <p className="text-xs text-muted-foreground">会影响首期规划里对支付和留存的建议。</p>
              </div>
              <Controller
                control={control}
                name="monetization"
                render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading ? "生成中..." : "生成 PRD 说明"}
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
              icon={Lightbulb}
              title="先把你的想法写下来"
              description="这里会输出项目概述、用户画像、功能模块、页面清单、数据模型、用户流程和一份可直接复制的 Codex Prompt。"
            />
          ) : null}

          {isLoading ? <LoadingSkeleton /> : null}

          {status === "error" ? (
            <GenerationFailureState
              description={errorMessage}
              category={errorCategory}
              onRetry={handleSubmit(onSubmit)}
              showDiagnostics={showDiagnostics}
              debugMeta={debugMeta}
            />
          ) : null}

          {status === "success" && result ? (
            <div className="space-y-4">
              <GlassCard className="space-y-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Result</p>
                    <h3 className="text-2xl font-semibold text-foreground">已生成可执行版本的需求说明</h3>
                  </div>
                  <CopyButton value={buildPrdCopy(result)} label="复制整份 PRD" />
                </div>

                <ResultTabs
                  defaultValue="prd"
                  items={[
                    {
                      value: "prd",
                      label: "PRD",
                      content: (
                        <div className="space-y-4">
                          <ResultCard title="项目概述" action={<CopyButton value={result.summary} />}>
                            <p className="text-sm leading-7 text-muted-foreground">{result.summary}</p>
                          </ResultCard>
                          <div className="grid gap-4 lg:grid-cols-2">
                            <ResultCard
                              title="用户画像"
                              action={
                                <CopyButton
                                  value={result.userPersona.map((item) => `${item.name}\n${item.description}`).join("\n\n")}
                                />
                              }
                            >
                              <div className="space-y-4">
                                {result.userPersona.map((item) => (
                                  <div key={item.name} className="rounded-[22px] bg-white/70 p-4">
                                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                                    <p className="mt-1 text-sm leading-7 text-muted-foreground">{item.description}</p>
                                    <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">目标</p>
                                    <p className="mt-1 text-sm leading-6 text-slate-700">{item.goals.join(" / ")}</p>
                                  </div>
                                ))}
                              </div>
                            </ResultCard>
                            <ResultCard
                              title="功能模块"
                              action={
                                <CopyButton
                                  value={result.features.map((item) => `[${item.priority}] ${item.title}：${item.description}`).join("\n")}
                                />
                              }
                            >
                              <div className="space-y-3">
                                {result.features.map((item) => (
                                  <div key={item.title} className="rounded-[22px] bg-white/70 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                                      <span className="rounded-full bg-slate-900/5 px-3 py-1 text-xs text-muted-foreground">{item.priority}</span>
                                    </div>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
                                  </div>
                                ))}
                              </div>
                            </ResultCard>
                          </div>
                          <div className="grid gap-4 lg:grid-cols-2">
                            <ResultCard title="页面清单" action={<CopyButton value={result.pages.map((item) => `${item.name}：${item.purpose}`).join("\n")} />}>
                              <div className="space-y-3">
                                {result.pages.map((item) => (
                                  <div key={item.name} className="rounded-[22px] bg-white/70 p-4">
                                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.purpose}</p>
                                    <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">关键模块</p>
                                    <p className="mt-1 text-sm leading-6 text-slate-700">{item.keyModules.join(" / ")}</p>
                                  </div>
                                ))}
                              </div>
                            </ResultCard>
                            <ResultCard
                              title="数据模型草案"
                              action={<CopyButton value={result.dataModels.map((item) => `${item.name}：${item.fields.join(", ")}`).join("\n")} />}
                            >
                              <div className="space-y-3">
                                {result.dataModels.map((item) => (
                                  <div key={item.name} className="rounded-[22px] bg-white/70 p-4">
                                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.notes}</p>
                                    <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">字段</p>
                                    <p className="mt-1 text-sm leading-6 text-slate-700">{item.fields.join(" / ")}</p>
                                  </div>
                                ))}
                              </div>
                            </ResultCard>
                          </div>
                          <ResultCard title="用户流程" action={<CopyButton value={result.userFlows.map((item) => `${item.title}\n${item.steps.join(" -> ")}`).join("\n\n")} />}>
                            <div className="grid gap-3 lg:grid-cols-3">
                              {result.userFlows.map((item) => (
                                <div key={item.title} className="rounded-[22px] bg-white/70 p-4">
                                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                                  <ol className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                                    {item.steps.map((step, index) => (
                                      <li key={step}>
                                        {index + 1}. {step}
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              ))}
                            </div>
                          </ResultCard>
                        </div>
                      )
                    },
                    {
                      value: "acceptance",
                      label: "验收标准",
                      content: (
                        <ResultCard title="首版验收标准" action={<CopyButton value={buildAcceptanceCopy(result)} />}>
                          <ol className="space-y-3 text-sm leading-7 text-muted-foreground">
                            {result.acceptanceCriteria.map((item, index) => (
                              <li key={item}>
                                {index + 1}. {item}
                              </li>
                            ))}
                          </ol>
                        </ResultCard>
                      )
                    },
                    {
                      value: "prompt",
                      label: "Codex Prompt",
                      content: <PromptBlock prompt={result.codexPrompt} />
                    },
                    {
                      value: "plan",
                      label: "开发计划",
                      content: (
                        <div className="space-y-4">
                          <ResultCard title="分阶段开发计划" action={<CopyButton value={buildPlanCopy(result)} />}>
                            <div className="grid gap-3">
                              {result.implementationPlan.map((item) => (
                                <div key={item.phase} className="rounded-[24px] bg-white/70 p-5">
                                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{item.phase}</p>
                                  <h4 className="mt-2 text-lg font-semibold text-foreground">{item.objective}</h4>
                                  <ul className="mt-4 space-y-2 text-sm leading-7 text-muted-foreground">
                                    {item.deliverables.map((detail) => (
                                      <li key={detail}>- {detail}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </ResultCard>
                        </div>
                      )
                    }
                  ]}
                />
              </GlassCard>

              {showDiagnostics ? <GenerationDebugSummary debugMeta={debugMeta} /> : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
