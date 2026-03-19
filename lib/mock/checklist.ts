import type {
  ChecklistInput,
  ModuleBoundary,
  ProjectType,
  RiskWarning,
  StackRecommendation,
  TodoItem
} from "@/types/checklist";

const projectLabels: Record<ProjectType, string> = {
  "saas-web": "SaaS Web",
  "tool-site": "工具站",
  "wechat-miniapp": "微信小程序",
  "mini-game": "轻游戏",
  "landing-page": "落地页"
};

export function buildRecommendedStack(input: ChecklistInput): StackRecommendation[] {
  return [
    {
      layer: "前端框架",
      recommendation: input.projectType === "wechat-miniapp" ? "Taro / 原生小程序框架" : "Next.js 15 + TypeScript",
      reason: `当前项目类型是 ${projectLabels[input.projectType]}，需要兼顾快速迭代和长期可维护性。`
    },
    {
      layer: "样式系统",
      recommendation: input.projectType === "wechat-miniapp" ? "Tailwind 风格 token + 原生样式约束" : "Tailwind CSS + shadcn/ui",
      reason: "可以更快建立统一视觉系统，避免 MVP 阶段组件风格失控。"
    },
    {
      layer: "数据层",
      recommendation: input.hasDatabase ? "Supabase / PostgreSQL" : "本地 mock 数据 + 可替换 repository 层",
      reason: input.hasDatabase ? "后续历史记录和账号体系需要稳定数据层。" : "首版先跑流程，避免过早引入持久化复杂度。"
    },
    {
      layer: "AI 能力",
      recommendation: input.hasAI ? "统一 LLM Gateway + provider adapter" : "预留 service 接口，不直接耦合模型 SDK",
      reason: "后续切换模型、做降级策略或配额限制时成本更低。"
    }
  ];
}

export function buildFolderStructure() {
  return `src/\n  app/\n    (marketing)/\n      page.tsx\n    (workspace)/\n      layout.tsx\n      prd/page.tsx\n      debug/page.tsx\n      checklist/page.tsx\n      history/page.tsx\n    api/\n      prd/generate/route.ts\n      debug/analyze/route.ts\n      checklist/generate/route.ts\n  components/\n    layout/\n    shared/\n    ui/\n  features/\n    landing/\n    prd-translator/\n    debug-station/\n    architecture-checklist/\n    history/\n  lib/\n    constants/\n    mock/\n    services/\n    utils.ts\n    validators/\n  types/`;
}

export function buildModuleBoundaries(input: ChecklistInput): ModuleBoundary[] {
  return [
    {
      module: "页面壳层",
      responsibility: "只负责路由、布局和拼装，不承载复杂业务逻辑。",
      interfaces: ["AppShell props", "页面级 server/client boundary"]
    },
    {
      module: "Feature 业务模块",
      responsibility: "负责表单、提交、结果渲染和页面内部状态。",
      interfaces: ["typed submit handler", "result presenter props"]
    },
    {
      module: "Route Handlers",
      responsibility: "接收请求、做 Zod 校验、返回稳定 JSON。",
      interfaces: ["POST /api/*", "ApiResponse<T>"]
    },
    {
      module: "Service Layer",
      responsibility: input.hasAI ? "隔离 mock 和未来真实 LLM 调用。" : "维持稳定输出协议，便于未来接 LLM。",
      interfaces: ["generatePrdFromIdea", "analyzeDebugInput", "generateArchitectureChecklist"]
    }
  ];
}

export function buildDevChecklist(input: ChecklistInput): TodoItem[] {
  return [
    {
      id: "scope",
      title: "先锁定 MVP 范围",
      description: "保证首版只覆盖核心路径，避免把登录、支付、管理后台一起塞进第一轮。"
    },
    {
      id: "contracts",
      title: "先把输入输出结构写死",
      description: "所有页面和 API 先对齐 schema 与类型，再开始接真实服务。"
    },
    {
      id: "state",
      title: "给每个工具页补齐状态",
      description: "至少实现 empty、loading、error、success 四种体验。"
    },
    {
      id: "ai",
      title: input.hasAI ? "预留统一模型网关" : "保持 service 层可替换",
      description: "后续接模型时不要把 provider 逻辑散落在页面里。"
    },
    {
      id: "history",
      title: "History 结构先设计好",
      description: "即便先不接库，也要保证未来能平滑接入查询、筛选和详情。"
    }
  ];
}

export function buildLaunchChecklist(input: ChecklistInput): TodoItem[] {
  return [
    {
      id: "copy",
      title: "检查所有 CTA 与复制链路",
      description: "确保结果可以直接复制给 Codex / Cursor，不出现断链。"
    },
    {
      id: "responsive",
      title: "确认桌面与移动端可用",
      description: "特别检查表单与结果区在小屏上的切换和滚动。"
    },
    {
      id: "perf",
      title: "验证关键页面首屏速度",
      description: "Landing 需要稳定承接流量，核心工具页需要快速进入输入。"
    },
    {
      id: "database",
      title: input.hasDatabase ? "核对数据库字段与索引" : "确认 mock 到真实数据的替换接口",
      description: input.hasDatabase ? "避免上线前才发现历史记录或查询结构不合理。" : "给后续接库留好边界，不要把 mock 写死在 UI。"
    },
    {
      id: "tracking",
      title: "埋点关键转化路径",
      description: "至少记录 Landing 进入工具页、生成成功、复制成功等行为。"
    }
  ];
}

export function buildRiskWarnings(input: ChecklistInput): RiskWarning[] {
  return [
    {
      title: "不要把 Prompt 模板直接写死在页面组件里",
      description: "一旦后续要接真实模型和版本管理，页面会迅速变成难以维护的大文件。",
      severity: "important"
    },
    {
      title: input.hasPayment ? "支付能力请后置到稳定核心路径之后" : "先别为未来功能过度设计",
      description: input.hasPayment
        ? "支付、额度和账号体系会显著抬高复杂度，首版应先验证用户是否真的愿意持续使用。"
        : "首版最容易因为担心未来扩展而抽象过度，影响落地速度。",
      severity: "watch"
    },
    {
      title: "History 页面很容易在接库时反向污染 UI 结构",
      description: "现在就把列表、筛选、详情抽屉和数据协议分开，后面会轻松很多。",
      severity: "critical"
    }
  ];
}
