"use client";

import { useMemo, useState } from "react";

import { ResultCard } from "@/components/shared/result-card";
import type { TodoItem } from "@/types/checklist";

type ChecklistGroupProps = {
  title: string;
  description?: string;
  items: TodoItem[];
};

export function ChecklistGroup({ title, description, items }: ChecklistGroupProps) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const progress = useMemo(
    () => items.filter((item) => checkedMap[item.id]).length,
    [checkedMap, items]
  );

  return (
    <ResultCard
      title={title}
      description={description}
      action={<span className="rounded-full bg-slate-900/5 px-3 py-1 text-xs text-muted-foreground">{progress}/{items.length} 已勾选</span>}
    >
      <div className="space-y-3">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex cursor-pointer items-start gap-3 rounded-[22px] border border-black/5 bg-white/70 px-4 py-4 transition hover:border-black/10"
          >
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
              checked={Boolean(checkedMap[item.id])}
              onChange={(event) =>
                setCheckedMap((current) => ({
                  ...current,
                  [item.id]: event.target.checked
                }))
              }
            />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">{item.title}</p>
              <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
            </div>
          </label>
        ))}
      </div>
    </ResultCard>
  );
}
