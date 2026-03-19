"use client";

import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string> = {
  label: string;
  value: T;
};

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange
}: SegmentedControlProps<T>) {
  return (
    <div className="inline-flex w-full rounded-[22px] bg-white/80 p-1 shadow-[inset_0_0_0_1px_rgba(15,23,42,0.04)]">
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-[18px] px-4 py-2.5 text-sm font-medium transition-all",
              active ? "bg-slate-950 text-white shadow-soft" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
