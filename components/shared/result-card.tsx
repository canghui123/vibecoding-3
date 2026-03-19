import type { ReactNode } from "react";

import { GlassCard } from "@/components/shared/glass-card";

type ResultCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function ResultCard({ title, description, action, children }: ResultCardProps) {
  return (
    <GlassCard className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {description ? <p className="text-sm leading-7 text-muted-foreground">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div>{children}</div>
    </GlassCard>
  );
}
