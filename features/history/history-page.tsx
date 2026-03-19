"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/shared/empty-state";
import { GlassCard } from "@/components/shared/glass-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { SectionHeader } from "@/components/shared/section-header";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchHistoryDetail, fetchHistoryList } from "@/features/history/history-api";
import { HistoryDetailPanel } from "@/features/history/history-detail-panel";
import { accessFeedback } from "@/lib/constants/access-feedback";
import { formatDateLabel } from "@/lib/utils";
import type {
  HistoryDetailViewState,
  HistoryItem,
  HistoryListResponse,
  HistoryType
} from "@/types/history";

const filterOptions = [
  { label: "全部", value: "all" },
  { label: "PRD", value: "prd" },
  { label: "Debug", value: "debug" },
  { label: "Checklist", value: "checklist" }
] as const;

export function HistoryPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof filterOptions)[number]["value"]>("all");
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState<HistoryItem | null>(null);
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [historyStatus, setHistoryStatus] = useState<HistoryListResponse["status"]>("available");
  const [isLoading, setIsLoading] = useState(true);
  const [detailState, setDetailState] = useState<HistoryDetailViewState>({
    status: "idle",
    item: null
  });
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    let cancelled = false;

    async function fetchHistory() {
      try {
        setIsLoading(true);
        const result = await fetchHistoryList();

        if (!cancelled) {
          setItems(result.items);
          setHistoryStatus(result.status);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchDetail() {
      if (!activeItem) {
        setDetailState({
          status: "idle",
          item: null
        });
        return;
      }

      setDetailState({
        status: "loading",
        item: null
      });

      const result = await fetchHistoryDetail(activeItem.id);

      if (!cancelled) {
        setDetailState({
          status: result.status,
          item: result.item
        });
      }
    }

    void fetchDetail();

    return () => {
      cancelled = true;
    };
  }, [activeItem]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const byType = filter === "all" ? true : item.type === (filter as HistoryType);
      const byQuery =
        deferredQuery.length === 0
          ? true
          : `${item.title} ${item.summary} ${item.tags.join(" ")}`.toLowerCase().includes(deferredQuery.toLowerCase());

      return byType && byQuery;
    });
  }, [deferredQuery, filter, items]);

  const emptyDescription =
    historyStatus === "unauthenticated"
      ? accessFeedback.history.unauthenticatedDescription
      : historyStatus === "unavailable"
        ? accessFeedback.history.unavailableDescription
      : historyStatus === "error"
        ? accessFeedback.history.errorDescription
        : "当前筛选条件下还没有内容";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="History"
        title="History 先作为登录后逐步开放的内测能力保留。"
        description="首版主路径是免登录试用 PRD、Debug 和 Checklist。History 与详情查询保留在这里，便于后续平滑恢复。"
      />

      <GlassCard className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">首版策略</p>
          <h3 className="text-lg font-semibold text-foreground">先试核心功能，再决定要不要登录看历史。</h3>
          <p className="text-sm leading-7 text-muted-foreground">
            如果你是从小红书流量直接进入，建议先用 PRD、Debug 或 Checklist。History 会作为登录后可用的内测入口继续保留，但不阻塞首版试用。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link href="/prd">立即试用 PRD</Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/debug">立即试用 Debug</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/contact">获取内测资格</Link>
          </Button>
        </div>
      </GlassCard>

      <GlassCard className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-center">
          <SegmentedControl options={filterOptions} value={filter} onChange={setFilter} />
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-10"
              placeholder="搜索标题、摘要或标签"
            />
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title={historyStatus === "unauthenticated" ? accessFeedback.history.unauthenticatedTitle : "当前筛选条件下还没有内容"}
            description={emptyDescription}
            actionLabel={historyStatus === "unauthenticated" ? "获取内测资格" : undefined}
            onAction={
              historyStatus === "unauthenticated"
                ? () => router.push("/contact?source=history")
                : undefined
            }
          />
        ) : (
          <div className="grid gap-4">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="rounded-[28px] border border-white/80 bg-white/70 px-5 py-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-glass"
                onClick={() => setActiveItem(item)}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-900/5 px-3 py-1 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                        {item.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDateLabel(item.createdAt)}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm leading-7 text-muted-foreground">{item.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-slate-900/5 px-3 py-1 text-xs text-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {historyStatus === "unauthenticated" ? (
        <div className="flex justify-center">
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/prd">先继续匿名生成</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/login?next=%2Fhistory">登录查看私有历史</Link>
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={Boolean(activeItem)} onOpenChange={(open) => (!open ? setActiveItem(null) : null)}>
        <DialogContent>
          {activeItem ? (
            <>
              <DialogHeader>
                <DialogTitle>{activeItem.title}</DialogTitle>
                <DialogDescription>
                  {activeItem.type.toUpperCase()} · {formatDateLabel(activeItem.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <HistoryDetailPanel state={detailState} previewItem={activeItem} />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
