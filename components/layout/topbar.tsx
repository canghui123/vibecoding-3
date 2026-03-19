"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { AuthStatus } from "@/features/auth/auth-status";
import { primaryNavItems } from "@/lib/constants/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { SessionState } from "@/types/auth";

type TopbarProps = {
  sessionState: SessionState;
};

export function Topbar({ sessionState }: TopbarProps) {
  const pathname = usePathname();
  const currentItem = primaryNavItems.find((item) => item.href === pathname) ?? primaryNavItems[1];

  return (
    <div className="sticky top-4 z-20 mb-6 flex items-center justify-between rounded-[28px] border border-white/80 bg-white/75 px-4 py-3 shadow-soft backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="icon" className="xl:hidden">
              <Menu className="h-4 w-4" />
              <span className="sr-only">打开导航</span>
            </Button>
          </SheetTrigger>
          <SheetContent>
            <div className="space-y-2">
              {primaryNavItems.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-start gap-3 rounded-[22px] px-4 py-4 transition-all",
                      active ? "bg-slate-950 text-white" : "hover:bg-slate-900/5"
                    )}
                  >
                    <div className={cn("rounded-full p-2", active ? "bg-white/10" : "bg-slate-900/5")}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className={cn("text-xs leading-6", active ? "text-white/70" : "text-muted-foreground")}>
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
        <div>
          <p className="text-sm font-semibold text-foreground">{currentItem.label}</p>
          <p className="text-xs text-muted-foreground">{currentItem.description}</p>
        </div>
      </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">回到首页</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/prd">立即试用</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/contact">留下联系方式</Link>
            </Button>
          </div>
          <AuthStatus sessionState={sessionState} />
        </div>
      </div>
  );
}
