import type { HistoryItem } from "@/types/history";

export const historyItems: HistoryItem[] = [
  {
    id: "prd-001",
    type: "prd",
    title: "AI 创业陪跑工具 PRD",
    summary: "从模糊想法整理成首版 PRD、页面结构和 Codex Prompt。",
    createdAt: "2026-03-17T09:00:00.000Z",
    tags: ["Web", "专业版", "变现"],
    preview: "围绕小红书场景，把想法整理成 PRD、验收标准和首期开发计划。"
  },
  {
    id: "debug-001",
    type: "debug",
    title: "Next.js 部署报错分析",
    summary: "定位部署阶段的环境变量缺失与服务端导入边界问题。",
    createdAt: "2026-03-17T08:20:00.000Z",
    tags: ["Deploy", "Next.js"],
    preview: "报错更像是部署环境与本地配置不一致，而不是业务逻辑全面损坏。"
  },
  {
    id: "checklist-001",
    type: "checklist",
    title: "SaaS Web 首版架构清单",
    summary: "输出推荐技术栈、目录结构、开发与上线 checklist。",
    createdAt: "2026-03-16T16:30:00.000Z",
    tags: ["SaaS", "AI API", "Database"],
    preview: "先把模块边界定住，避免未来把页面、API 和服务层耦合在一起。"
  },
  {
    id: "prd-002",
    type: "prd",
    title: "微信小程序生成器需求整理",
    summary: "聚焦小程序 MVP，明确页面和核心数据模型。",
    createdAt: "2026-03-15T11:18:00.000Z",
    tags: ["小程序", "简版"],
    preview: "先做可验证的流程闭环，不必在首版就把营销、会员和后台同时做完。"
  }
];
