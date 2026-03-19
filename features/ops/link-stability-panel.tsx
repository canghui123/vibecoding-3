"use client";

import { useEffect, useState } from "react";

import { GlassCard } from "@/components/shared/glass-card";
import {
  readGenerationStabilitySnapshot,
  type GenerationStabilitySnapshot,
  type GenerationStabilityTool
} from "@/lib/generation/link-stability";

function getRecommendation(snapshot: GenerationStabilitySnapshot | null) {
  if (!snapshot) {
    return "先手动跑一次对应链路，再回来确认最近一次结果。";
  }

  if (snapshot.lastResult === "success") {
    return "最近一次链路成功，可以继续联调，优先观察连续多次提交时是否仍然稳定。";
  }

  if (snapshot.providerResponded && snapshot.providerHttpStatus && snapshot.providerHttpStatus >= 400) {
    return `最近一次 provider 已响应，HTTP ${snapshot.providerHttpStatus}。优先检查 LLM_BASE_URL、LLM_API_KEY、LLM_MODEL 是否与当前 provider 兼容。`;
  }

  switch (snapshot.errorCategory) {
    case "timeout":
      return "最近一次主要卡在 timeout，优先检查 LLM_TIMEOUT_MS、provider 延迟和 staging 网络情况。";
    case "unavailable":
      return "最近一次主要是 unavailable，优先检查 LLM_BASE_URL、LLM_API_KEY、LLM_MODEL 和 provider 健康状态。";
    case "invalid_output":
      return "最近一次主要是 invalid_output，说明模型返回内容仍不够稳定，建议继续观察 structured output 兼容性。";
    case "schema_error":
      return "最近一次主要是 schema_error，说明字段结构仍有偏差，建议优先关注漏字段或枚举值错误。";
    case "unknown":
    default:
      return "最近一次失败未归到更明确类型，建议结合 /ops、Sentry 和网络面板继续排查。";
  }
}

function StabilityCard({
  title,
  snapshot
}: {
  title: string;
  snapshot: GenerationStabilitySnapshot | null;
}) {
  return (
    <GlassCard className="space-y-3">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
      {snapshot ? (
        <>
          <p className="text-base font-semibold text-foreground">
            最近一次 {snapshot.lastResult === "success" ? "成功" : "失败"}
          </p>
          <div className="grid gap-2 text-sm text-slate-700">
            <p>error category: {snapshot.errorCategory ?? "none"}</p>
            <p>persisted or not: {snapshot.persisted}</p>
            <p>providerResponded: {String(snapshot.providerResponded)}</p>
            <p>providerHttpStatus: {snapshot.providerHttpStatus ?? "null"}</p>
            <p>responseFormatMode: {snapshot.responseFormatMode}</p>
            <p>schemaAttemptCount: {snapshot.schemaAttemptCount}</p>
            <p>timedOut: {String(snapshot.timedOut)}</p>
            <p>updated at: {snapshot.updatedAt}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {snapshot.lastResult === "success" ? "建议：继续联调" : "建议：先按失败类型排 provider"}
            </p>
            <p className="text-sm leading-7 text-muted-foreground">{getRecommendation(snapshot)}</p>
          </div>
        </>
      ) : (
        <p className="text-sm leading-7 text-muted-foreground">{getRecommendation(snapshot)}</p>
      )}
    </GlassCard>
  );
}

export function LinkStabilityPanel() {
  const [snapshots, setSnapshots] = useState<Record<GenerationStabilityTool, GenerationStabilitySnapshot | null>>({
    prd: null,
    debug: null
  });

  useEffect(() => {
    setSnapshots({
      prd: readGenerationStabilitySnapshot("prd"),
      debug: readGenerationStabilitySnapshot("debug")
    });
  }, []);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <StabilityCard title="PRD Link Stability" snapshot={snapshots.prd} />
      <StabilityCard title="Debug Link Stability" snapshot={snapshots.debug} />
    </div>
  );
}
