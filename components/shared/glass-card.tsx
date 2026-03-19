import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function GlassCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-white/80 bg-white/72 p-6 shadow-soft backdrop-blur-xl",
        className
      )}
      {...props}
    />
  );
}
