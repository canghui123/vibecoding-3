import type { Route } from "next";
import type { LucideIcon } from "lucide-react";
import { BugPlay, ClipboardList, FileText, History, House } from "lucide-react";

export type NavItem = {
  href: Route;
  label: string;
  description: string;
  icon: LucideIcon;
};

export const primaryNavItems: NavItem[] = [
  {
    href: "/",
    label: "首页",
    description: "快速理解产品价值",
    icon: House
  },
  {
    href: "/prd",
    label: "PRD 翻译器",
    description: "把想法变成 AI 能执行的说明",
    icon: FileText
  },
  {
    href: "/debug",
    label: "Debug 救急站",
    description: "把报错翻译成人话再修",
    icon: BugPlay
  },
  {
    href: "/checklist",
    label: "架构清单",
    description: "开发前先把边界和风险定住",
    icon: ClipboardList
  },
  {
    href: "/history",
    label: "History",
    description: "登录后可用，首版先作为内测能力保留",
    icon: History
  }
];
