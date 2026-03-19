import { AlertTriangle } from "lucide-react";

import { GenerationDebugSummary } from "@/components/shared/generation-debug-summary";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import type {
  GenerationDebugMeta,
  GenerationFailureCategory
} from "@/types/api";

const failureHints: Record<GenerationFailureCategory, string> = {
  timeout: "这次更像是模型响应超时。建议稍等片刻再试，或先缩短一次输入再看稳定性。",
  unavailable: "这次更像是模型服务当前不可用。可以先去 /ops 看 LLM Gateway 是否就绪。",
  invalid_output: "这次像是模型返回了不完整或不可解析的结果。通常再试一次会比盲改输入更有效。",
  schema_error: "这次模型有返回内容，但结构不完整。先重试一次，再观察是否持续集中在同一类型。",
  unknown: "这次失败没有归到更明确的类型。优先看 /ops、Sentry 或浏览器网络面板里的安全错误信息。"
};

type GenerationFailureStateProps = {
  description: string;
  category: GenerationFailureCategory;
  onRetry?: () => void;
  showDiagnostics?: boolean;
  debugMeta?: GenerationDebugMeta;
};

export function GenerationFailureState({
  description,
  category,
  onRetry,
  showDiagnostics = false,
  debugMeta
}: GenerationFailureStateProps) {
  return (
    <div className="space-y-4">
      <GlassCard className="flex min-h-[320px] flex-col items-center justify-center gap-5 text-center">
        <div className="rounded-full bg-rose-500/10 p-4 text-rose-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">这次生成没跑通</h3>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">{description}</p>
          <p className="max-w-md text-sm leading-7 text-slate-700">{failureHints[category]}</p>
        </div>
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            再试一次
          </Button>
        ) : null}
      </GlassCard>

      {showDiagnostics ? (
        <GenerationDebugSummary debugMeta={debugMeta} />
      ) : null}
    </div>
  );
}
