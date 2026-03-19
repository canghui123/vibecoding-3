import { AlertTriangle } from "lucide-react";

import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  description: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = "这次生成没跑通",
  description,
  onRetry
}: ErrorStateProps) {
  return (
    <GlassCard className="flex min-h-[320px] flex-col items-center justify-center gap-5 text-center">
      <div className="rounded-full bg-rose-500/10 p-4 text-rose-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
        <p className="max-w-md text-sm leading-7 text-muted-foreground">{description}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          再试一次
        </Button>
      ) : null}
    </GlassCard>
  );
}
