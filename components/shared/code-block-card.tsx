import { Code2 } from "lucide-react";

import { CopyButton } from "@/components/shared/copy-button";
import { GlassCard } from "@/components/shared/glass-card";

type CodeBlockCardProps = {
  title: string;
  code: string;
  languageLabel?: string;
};

export function CodeBlockCard({ title, code, languageLabel = "TEXT" }: CodeBlockCardProps) {
  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-slate-900/5 p-2">
            <Code2 className="h-4 w-4 text-slate-700" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{languageLabel}</p>
          </div>
        </div>
        <CopyButton value={code} />
      </div>
      <pre className="overflow-x-auto px-5 py-5 font-mono text-xs leading-6 text-slate-700">
        <code>{code}</code>
      </pre>
    </GlassCard>
  );
}
