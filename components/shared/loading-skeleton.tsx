export function LoadingSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="h-12 animate-pulse rounded-[28px] bg-white/70 shadow-soft" />
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4 rounded-[28px] bg-white/70 p-6 shadow-soft">
          <div className="h-5 w-40 animate-pulse rounded-full bg-slate-200" />
          <div className="h-24 animate-pulse rounded-[24px] bg-slate-100" />
          <div className="grid gap-3 md:grid-cols-2">
            <div className="h-24 animate-pulse rounded-[24px] bg-slate-100" />
            <div className="h-24 animate-pulse rounded-[24px] bg-slate-100" />
          </div>
        </div>
        <div className="space-y-4 rounded-[28px] bg-white/70 p-6 shadow-soft">
          <div className="h-5 w-28 animate-pulse rounded-full bg-slate-200" />
          <div className="h-36 animate-pulse rounded-[24px] bg-slate-100" />
          <div className="h-28 animate-pulse rounded-[24px] bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
