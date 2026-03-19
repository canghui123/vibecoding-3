import type {
  AudienceLevel,
  OutputStyle,
  PrdDataModel,
  PrdFeature,
  PrdImplementationPhase,
  PrdPage,
  PrdPersona,
  PrdPlatform,
  PrdUserFlow
} from "@/types/prd";

const platformLabels: Record<PrdPlatform, string> = {
  web: "SaaS Web",
  miniapp: "微信小程序",
  h5: "H5",
  game: "轻游戏"
};

const audienceLabels: Record<AudienceLevel, string> = {
  beginner: "刚开始做产品的小白用户",
  opc: "正在跑副业项目的 OPC / Solo Founder",
  experienced: "有产品经验、希望提高交付效率的独立开发者"
};

const styleLabels: Record<OutputStyle, string> = {
  lite: "简版",
  professional: "专业版",
  codex: "Codex 版"
};

export function buildPrdSummary(platform: PrdPlatform, audienceLevel: AudienceLevel, monetization: boolean) {
  return `这是一个面向 ${platformLabels[platform]} 场景的 Vibe Coding 辅助产品，优先服务 ${audienceLabels[audienceLevel]}。核心目标是把模糊想法、复杂报错和架构决策，转成 AI 真能执行的清晰输入，帮助用户更快从想法走到可上线版本。当前版本默认 ${monetization ? "保留变现路径设计" : "优先验证产品价值，不强绑定变现链路"}。`;
}

export function buildPrdPersona(audienceLevel: AudienceLevel): PrdPersona[] {
  const primaryPersona =
    audienceLevel === "beginner"
      ? {
          name: "想学会做产品的小白",
          description: "会搜索教程，也会尝试让 AI 帮自己做产品，但很难把想法说清。",
          goals: ["先做出第一个可用版本", "知道该让 AI 先做什么", "不被报错吓退"],
          frustrations: ["不知道 PRD 怎么写", "看到报错就想乱改", "担心项目越做越散"]
        }
      : audienceLevel === "opc"
        ? {
            name: "在做副业产品的独立开发者",
            description: "已经在用 Cursor、Codex 或其他 AI 工具做产品，希望减少返工。",
            goals: ["更快定义需求边界", "减少 debug 时间", "更稳地走到上线"],
            frustrations: ["需求表达不稳定", "AI 输出方向容易跑偏", "缺少上线前的系统检查"]
          }
        : {
            name: "要提升交付效率的产品型开发者",
            description: "懂产品节奏，但希望把规范化分析前置给 AI，减少低价值沟通。",
            goals: ["建立更稳定的 AI 协作流程", "让 PRD / Debug / 架构产出标准化", "提高复用率"],
            frustrations: ["多人协作信息不一致", "错误分析缺少优先级", "项目架构容易被短期需求带偏"]
          };

  return [
    primaryPersona,
    {
      name: "内容场景验证者",
      description: "来自小红书流量，通常带着具体想法或具体报错进入产品。",
      goals: ["10 分钟内看见可复制的输出", "知道下一步该交给哪一个 AI 工具", "得到一份能继续迭代的结构"],
      frustrations: ["工具站文案听起来很玄", "结果太空泛、不能直接用", "输出碎片多，无法形成行动清单"]
    }
  ];
}

export function buildPrdFeatures(): PrdFeature[] {
  return [
    {
      title: "PRD 翻译器",
      description: "把模糊想法转成项目概述、功能模块、页面清单、数据模型和开发 Prompt。",
      priority: "P0"
    },
    {
      title: "Debug 救急站",
      description: "把报错翻译成人话，并给出排查路径、修复 Prompt 和是否回滚的建议。",
      priority: "P0"
    },
    {
      title: "架构清单生成器",
      description: "根据项目类型和配置生成技术栈、目录结构、模块边界和上线清单。",
      priority: "P0"
    },
    {
      title: "历史记录占位",
      description: "提供静态历史列表和详情抽屉，为后续接数据库和账号体系预留结构。",
      priority: "P1"
    },
    {
      title: "统一复制与状态反馈",
      description: "所有关键结果都支持一键复制，并具备空态、加载态、错误态和成功态。",
      priority: "P1"
    }
  ];
}

export function buildPrdPages(): PrdPage[] {
  return [
    {
      name: "Landing Page",
      purpose: "承接小红书流量，10 秒内让用户理解产品价值并进入工具页。",
      keyModules: ["Hero", "痛点说明", "三大核心功能", "使用流程", "FAQ", "CTA"]
    },
    {
      name: "PRD 翻译器",
      purpose: "输入想法，输出结构化 PRD、验收标准、Codex Prompt 和开发计划。",
      keyModules: ["左侧表单", "结果 Tabs", "复制按钮", "状态反馈"]
    },
    {
      name: "Debug 救急站",
      purpose: "输入报错和上下文，快速给出能执行的排查和修复建议。",
      keyModules: ["报错输入区", "严重等级", "排查步骤", "修复 Prompt"]
    },
    {
      name: "架构清单生成器",
      purpose: "在开发前明确栈、目录、模块边界和上线风险。",
      keyModules: ["配置区", "技术栈建议", "目录结构", "Checklist", "风险提醒"]
    },
    {
      name: "History",
      purpose: "沉淀历史生成记录，为未来接账号体系和数据存储做准备。",
      keyModules: ["筛选", "搜索", "列表卡片", "详情抽屉"]
    }
  ];
}

export function buildPrdDataModels(): PrdDataModel[] {
  return [
    {
      name: "GenerationRequest",
      fields: ["id", "type", "inputPayload", "createdAt", "status"],
      notes: "统一承载 PRD / Debug / Checklist 的输入请求，方便未来做历史记录和分析。"
    },
    {
      name: "GenerationResult",
      fields: ["requestId", "summary", "sections", "copyText", "updatedAt"],
      notes: "存储结构化输出结果，后续接数据库时可以保持 API 输出不变。"
    },
    {
      name: "HistoryItem",
      fields: ["id", "type", "title", "summary", "tags", "createdAt"],
      notes: "History 列表页需要的轻量摘要模型。"
    },
    {
      name: "WorkspacePreference",
      fields: ["userId?", "defaultPlatform", "preferredStyle", "lastUsedTool"],
      notes: "首版无需真实持久化，但类型先留好。"
    }
  ];
}

export function buildPrdFlows(): PrdUserFlow[] {
  return [
    {
      title: "从想法到 PRD",
      steps: ["输入产品想法", "选择平台和用户类型", "点击生成", "查看结构化 PRD", "复制 Prompt 给 Codex/Cursor"]
    },
    {
      title: "从报错到修复指令",
      steps: ["粘贴报错文本", "补充场景和刚做过的操作", "生成分析结果", "按步骤排查", "复制修复 Prompt 继续调试"]
    },
    {
      title: "从开发前到上线前",
      steps: ["选择项目类型和关键配置", "生成技术栈和目录结构", "勾选开发 checklist", "查看上线 checklist", "按风险提醒补齐短板"]
    }
  ];
}

export function buildAcceptanceCriteria(style: OutputStyle): string[] {
  return [
    "用户可以在 1 分钟内看懂每个工具页该输入什么、会得到什么。",
    "三个工具页都具备 empty、loading、error、success 四种完整状态。",
    "所有关键结果模块都支持一键复制，复制后有明确反馈。",
    "输出内容必须具备行动性，不能只给空泛描述。",
    `结果呈现风格需符合当前所选的 ${styleLabels[style]} 输出预期。`,
    "所有 API 响应结构稳定，方便后续替换成真实模型服务。"
  ];
}

export function buildCodexPrompt(rawIdea: string, platform: PrdPlatform, outputStyle: OutputStyle) {
  return `你是一名资深全栈产品工程师。请基于下面这个产品想法，输出一份适合直接进入开发的产品说明和实现建议。\n\n产品想法：${rawIdea}\n目标平台：${platformLabels[platform]}\n输出风格：${styleLabels[outputStyle]}\n\n请严格按以下结构输出：\n1. 项目概述\n2. 目标用户与场景\n3. 核心功能模块\n4. 页面结构\n5. 数据模型草案\n6. 用户流程\n7. 验收标准\n8. 首期开发计划\n\n要求：\n- 用中文输出\n- 避免空泛描述\n- 每个模块都尽量写到可以直接开工的粒度\n- 如果有不确定项，请写成可决策的建议项`;
}

export function buildImplementationPlan(monetization: boolean): PrdImplementationPhase[] {
  return [
    {
      phase: "Phase 1",
      objective: "先跑通匿名可用的核心工作流",
      deliverables: ["Landing Page", "三大工具页", "mock API", "统一 AppShell", "结果复制能力"]
    },
    {
      phase: "Phase 2",
      objective: "补齐数据沉淀与留存能力",
      deliverables: ["Supabase 历史记录", "用户登录", "生成结果持久化", "搜索与筛选优化"]
    },
    {
      phase: "Phase 3",
      objective: monetization ? "接入变现闭环并提升转化效率" : "验证真实使用频次并打磨结果质量",
      deliverables: monetization
        ? ["订阅方案", "额度限制", "支付流程", "分享裂变入口"]
        : ["更强的 Prompt 模板", "多轮追问", "输出质量反馈闭环", "模型策略优化"]
    }
  ];
}
