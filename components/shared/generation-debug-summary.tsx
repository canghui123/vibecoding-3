import { GlassCard } from "@/components/shared/glass-card";
import {
  createGenerationDebugMeta,
  type GenerationDebugMeta,
  type GenerationFailureCategory,
  type GenerationPersistenceState
} from "@/types/api";

function formatCategory(category: GenerationFailureCategory | null) {
  if (!category) {
    return "none";
  }

  return category;
}

function formatPersistence(value: GenerationPersistenceState) {
  return value;
}

type GenerationDebugSummaryProps = {
  debugMeta?: GenerationDebugMeta;
};

export function GenerationDebugSummary({
  debugMeta
}: GenerationDebugSummaryProps) {
  const normalizedDebugMeta = createGenerationDebugMeta(debugMeta ?? {});

  return (
    <GlassCard className="space-y-3">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">内部调试摘要</p>
      <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
        <p>diagnosticsVisible: true</p>
        <p>debugMetaPresent: {String(Boolean(debugMeta))}</p>
        <p>request started: {String(normalizedDebugMeta.requestStarted)}</p>
        <p>response received: {String(normalizedDebugMeta.responseReceived)}</p>
        <p>error category: {formatCategory(normalizedDebugMeta.errorCategory)}</p>
        <p>persisted or not: {formatPersistence(normalizedDebugMeta.persisted)}</p>
        <p>providerRequestStarted: {String(normalizedDebugMeta.providerRequestStarted)}</p>
        <p>providerResponded: {String(normalizedDebugMeta.providerResponded)}</p>
        <p>providerHttpStatus: {normalizedDebugMeta.providerHttpStatus ?? "null"}</p>
        <p>providerErrorType: {normalizedDebugMeta.providerErrorType ?? "null"}</p>
        <p>providerErrorCode: {normalizedDebugMeta.providerErrorCode ?? "null"}</p>
        <p>responseFormatMode: {normalizedDebugMeta.responseFormatMode}</p>
        <p>schemaAttemptCount: {normalizedDebugMeta.schemaAttemptCount}</p>
        <p>timedOut: {String(normalizedDebugMeta.timedOut)}</p>
      </div>
      <p className="text-xs leading-6 text-slate-500">requestId: {normalizedDebugMeta.requestId}</p>
    </GlassCard>
  );
}
