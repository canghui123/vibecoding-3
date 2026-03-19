import { CodeBlockCard } from "@/components/shared/code-block-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { accessFeedback } from "@/lib/constants/access-feedback";
import type { HistoryDetailViewState, HistoryItem } from "@/types/history";

type HistoryDetailPanelProps = {
  state: HistoryDetailViewState;
  previewItem: HistoryItem | null;
};

function stringifyPayload(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export function HistoryDetailPanel({
  state,
  previewItem
}: HistoryDetailPanelProps) {
  if (state.status === "idle" || state.status === "loading") {
    return <LoadingSkeleton />;
  }

  if (state.status === "unavailable") {
    return (
      <EmptyState
        title={accessFeedback.detail.unavailableTitle}
        description={accessFeedback.detail.unavailableDescription}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <EmptyState
        title={accessFeedback.detail.unauthenticatedTitle}
        description={accessFeedback.detail.unauthenticatedDescription}
      />
    );
  }

  if (state.status === "not_found") {
    return (
      <EmptyState
        title={accessFeedback.detail.notFoundTitle}
        description={accessFeedback.detail.notFoundDescription}
      />
    );
  }

  if (state.status === "error" || !state.item) {
    return <ErrorState description={accessFeedback.detail.errorDescription} />;
  }

  return (
    <div className="space-y-4">
      <GlassCard className="space-y-2">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">摘要</p>
        <p className="text-sm leading-7 text-muted-foreground">{state.item.summary}</p>
      </GlassCard>
      <GlassCard className="space-y-2">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">预览</p>
        <p className="text-sm leading-7 text-muted-foreground">{state.item.preview}</p>
      </GlassCard>
      <div className="flex flex-wrap gap-2">
        {(state.item.tags.length > 0 ? state.item.tags : previewItem?.tags ?? []).map((tag) => (
          <span key={tag} className="rounded-full bg-slate-900/5 px-3 py-1 text-xs text-slate-700">
            {tag}
          </span>
        ))}
      </div>
      <CodeBlockCard
        title="输入 Payload"
        languageLabel="JSON"
        code={stringifyPayload(state.item.inputPayload)}
      />
      <CodeBlockCard
        title="输出 Payload"
        languageLabel="JSON"
        code={stringifyPayload(state.item.outputPayload)}
      />
    </div>
  );
}
