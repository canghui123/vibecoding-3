import type { LucideIcon } from "lucide-react";
import { Sparkles } from "lucide-react";

import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  icon: Icon = Sparkles,
  actionLabel,
  onAction
}: EmptyStateProps) {
  return (
    <GlassCard className="flex min-h-[360px] flex-col items-center justify-center gap-5 text-center">
      <div className="rounded-full bg-white p-4 shadow-soft">
        <Icon className="h-7 w-7 text-slate-700" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
        <p className="max-w-md text-sm leading-7 text-muted-foreground">{description}</p>
      </div>
      {actionLabel && onAction ? (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </GlassCard>
  );
}
