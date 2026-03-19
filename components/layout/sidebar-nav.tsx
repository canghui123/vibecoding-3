"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { primaryNavItems } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[292px] shrink-0 xl:block">
      <div className="sticky top-6 flex h-[calc(100vh-3rem)] flex-col rounded-[32px] border border-white/80 bg-white/78 p-5 shadow-soft backdrop-blur-xl">
        <div className="mb-8 space-y-3 px-2">
          <div className="inline-flex rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
            Vibe Coding 护航员
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">把想法、报错和架构，翻译成 AI 真能执行的输入。</h1>
            <p className="text-sm leading-7 text-muted-foreground">
              面向小红书流量场景打造的轻量工作台。先把方向说清，再让 AI 动手。
            </p>
          </div>
        </div>
        <nav className="space-y-2">
          {primaryNavItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-start gap-3 rounded-[24px] px-4 py-4 transition-all",
                  active ? "bg-slate-950 text-white shadow-soft" : "text-slate-700 hover:bg-slate-900/5"
                )}
              >
                <div className={cn("rounded-full p-2", active ? "bg-white/10" : "bg-slate-900/5")}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className={cn("text-xs leading-6", active ? "text-white/72" : "text-muted-foreground")}>
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-[24px] bg-slate-900/[0.03] p-4">
          <p className="text-sm font-medium text-foreground">首版说明</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            当前首版优先走免登录试用。PRD、Debug、Checklist 可直接体验，History 作为登录后逐步开放的保留能力。
          </p>
        </div>
      </div>
    </aside>
  );
}
