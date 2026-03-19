"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, RotateCcw } from "lucide-react";

import { AutoResizeTextarea } from "@/components/shared/auto-resize-textarea";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import { GenerationDebugSummary } from "@/components/shared/generation-debug-summary";
import { GenerationFailureState } from "@/components/shared/generation-failure-state";
import { GlassCard } from "@/components/shared/glass-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { PromptBlock } from "@/components/shared/prompt-block";
import { ResultCard } from "@/components/shared/result-card";
import { SectionHeader } from "@/components/shared/section-header";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { Button } from "@/components/ui/button";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";
import {
  ApiRequestError,
  isAbortLikeError,
  postJsonWithMeta
} from "@/lib/client-api";
import { saveGenerationStabilitySnapshot } from "@/lib/generation/link-stability";
import { debugInputSchema } from "@/lib/validators/debug";
import {
  createGenerationDebugMeta,
  type GenerationDebugMeta,
  type GenerationFailureCategory
} from "@/types/api";
import type { DebugInput, DebugOutput } from "@/types/debug";

const scenarioOptions = [
  { label: "本地运行", value: "local" },
  { label: "构建失败", value: "build" },
  { label: "部署失败", value: "deploy" },
  { label: "数据库", value: "database" },
  { label: "API", value: "api" }
] as const;

const defaultValues: DebugInput = {
  errorText: "",
  scenario: "local",
  whatChanged: "",
  stack: ""
};

type DebugWorkspaceProps = {
  showDiagnostics?: boolean;
  initialFailure?: {
    message: string;
    category: GenerationFailureCategory;
    debugMeta: GenerationDebugMeta;
  };
};

const defaultDebugMeta: GenerationDebugMeta = createGenerationDebugMeta();

function createRequestId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `debug-${crypto.randomUUID()}`;
  }

  return `debug-${Date.now()}`;
}

export function DebugWorkspace({
  showDiagnostics = false,
  initialFailure
}: DebugWorkspaceProps) {
  const [result, setResult] = useState<DebugOutput | null>(null);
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

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<DebugInput>({
    resolver: zodResolver(debugInputSchema),
    defaultValues
  });

  const currentScenario = watch("scenario");
  const isLoading = status === "loading" || isPending;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  async function onSubmit(values: DebugInput) {
    if (isLoading) {
      return;
    }

    const requestId = createRequestId();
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
    captureBrowserEvent(analyticsEvents.startDebugAnalysis, {
      scenario: values.scenario,
      hasStack: Boolean(values.stack)
    });

    try {
      const response = await postJsonWithMeta<DebugInput, DebugOutput>(
        "/api/debug/analyze",
        values,
        {
          signal: controller.signal
        }
      );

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
        tool: "debug",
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
      captureBrowserEvent(analyticsEvents.debugAnalysisSuccess, {
        severity: response.data.severity,
        causeCount: response.data.probableCauses.length,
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
          : new ApiRequestError("分析报错时出现未知错误。", {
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
        tool: "debug",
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
      captureBrowserEvent(analyticsEvents.debugAnalysisFailed, {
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
    setValue("errorText", "TypeError: Cannot read properties of undefined (reading 'map')");
    setValue("scenario", "local");
    setValue("whatChanged", "我刚把列表组件拆成了 Server Component 和 Client Component 两层");
    setValue("stack", "Next.js 15 + TypeScript + App Router");
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Debug Station"
        title="报错别硬猜，先翻译成人话再修。"
        description="首版支持免登录直接试用。输入报错文本和上下文，系统会给出严重等级、最可能原因、排查步骤和可直接复制的修复 Prompt。"
      />

      <GlassCard className="space-y-3">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">免登录试用</p>
        <p className="text-sm leading-7 text-muted-foreground">
          如果你是第一次进来，建议先直接贴报错试一次。登录和 History 不是首版主路径，不会阻塞这条救急流程。
        </p>
      </GlassCard>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <GlassCard className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">输入区</h3>
            <p className="text-sm leading-7 text-muted-foreground">尽量保留原始报错，不要先自己翻译。</p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">报错文本</label>
              <AutoResizeTextarea placeholder="粘贴完整报错，越完整越容易判断..." {...register("errorText")} />
              {errors.errorText ? <p className="text-xs text-rose-600">{errors.errorText.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">报错场景</label>
              <div className="grid grid-cols-2 gap-2">
                {scenarioOptions.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setValue("scenario", item.value)}
                    className={`rounded-[20px] px-4 py-3 text-sm font-medium transition ${
                      currentScenario === item.value
                        ? "bg-slate-950 text-white shadow-soft"
                        : "bg-white/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">我刚做了什么</label>
              <AutoResizeTextarea placeholder="比如：刚改了数据请求、拆了组件、换了环境变量..." {...register("whatChanged")} />
              {errors.whatChanged ? <p className="text-xs text-rose-600">{errors.whatChanged.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">技术栈（可选）</label>
              <input
                {...register("stack")}
                placeholder="如 Next.js 15 + TypeScript + Supabase"
                className="flex h-11 w-full rounded-[20px] border border-white/80 bg-white/80 px-4 py-2 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] placeholder:text-muted-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading ? "分析中..." : "开始分析报错"}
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
              icon={AlertCircle}
              title="先把报错贴进来"
              description="这里会给出严重等级、人话解释、最可能原因、排查步骤、修复 Prompt，以及哪些地方不要乱改。"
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
              <ResultCard title="严重等级与人话解释" action={<SeverityBadge severity={result.severity} />}>
                <p className="text-sm leading-7 text-muted-foreground">{result.plainExplanation}</p>
              </ResultCard>
              <div className="grid gap-4 lg:grid-cols-2">
                <ResultCard title="最可能原因" action={<CopyButton value={result.probableCauses.join("\n")} />}>
                  <ul className="space-y-3 text-sm leading-7 text-muted-foreground">
                    {result.probableCauses.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </ResultCard>
                <ResultCard title="排查步骤" action={<CopyButton value={result.triageSteps.join("\n")} />}>
                  <ol className="space-y-3 text-sm leading-7 text-muted-foreground">
                    {result.triageSteps.map((item, index) => (
                      <li key={item}>
                        {index + 1}. {item}
                      </li>
                    ))}
                  </ol>
                </ResultCard>
              </div>
              <PromptBlock title="可直接复制给 Codex / Cursor 的修复 Prompt" prompt={result.fixPrompt} />
              <div className="grid gap-4 lg:grid-cols-2">
                <ResultCard title="是否建议回滚">
                  <p className="text-sm leading-7 text-muted-foreground">{result.rollbackAdvice}</p>
                </ResultCard>
                <ResultCard title="不建议乱改的部分" action={<CopyButton value={result.doNotTouch.join("\n")} />}>
                  <ul className="space-y-3 text-sm leading-7 text-muted-foreground">
                    {result.doNotTouch.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </ResultCard>
              </div>
              <div className="flex justify-end">
                <Button type="button" variant="outline">
                  <RotateCcw className="h-4 w-4" />
                  我试过了但没好
                </Button>
              </div>

              {showDiagnostics ? <GenerationDebugSummary debugMeta={debugMeta} /> : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
