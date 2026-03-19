import type { DebugInput, DebugScenario, DebugSeverity } from "@/types/debug";

const scenarioLabels: Record<DebugScenario, string> = {
  local: "本地运行",
  build: "构建阶段",
  deploy: "部署阶段",
  database: "数据库相关",
  api: "接口调用"
};

export function inferSeverity(input: DebugInput): DebugSeverity {
  const combined = `${input.errorText} ${input.whatChanged}`.toLowerCase();

  if (input.scenario === "database" || combined.includes("migration") || combined.includes("cannot connect")) {
    return "high";
  }

  if (input.scenario === "deploy" || combined.includes("build failed") || combined.includes("undefined")) {
    return "medium";
  }

  if (combined.includes("payment") || combined.includes("auth")) {
    return "high";
  }

  return "low";
}

export function buildPlainExplanation(input: DebugInput, severity: DebugSeverity) {
  return `这条报错出现在${scenarioLabels[input.scenario]}阶段，当前判断为 ${severity.toUpperCase()} 优先级。它更像是“某个依赖关系或数据前提不成立”，而不是整个项目已经坏掉。先确认最近改动影响了哪一层，再逐层回收范围，会比直接全局搜索替换更稳。`;
}

export function buildProbableCauses(input: DebugInput): string[] {
  return [
    "最近改动的文件拆分后，导入路径或默认导出/具名导出发生了变化。",
    "某个变量在渲染或调用前没有拿到预期数据，导致运行时读取 `undefined`。",
    input.stack
      ? `当前技术栈是 ${input.stack}，可能存在框架版本或边界约定没有对齐。`
      : "当前上下文里缺少更明确的技术栈信息，导致排查范围偏大。",
    "为了快速修复做过试探性修改，但没有先锁定触发报错的最小复现场景。"
  ];
}

export function buildTriageSteps(input: DebugInput): string[] {
  return [
    "先回到触发报错的页面或命令，确认报错是否可以稳定复现。",
    "只看你刚改过的文件和它的直接依赖，不要一上来全局乱搜。",
    "如果是组件拆分或模块抽离，逐个检查导出方式、导入路径和 props / 参数传递。",
    `结合“我刚做了什么”这条线索：${input.whatChanged}，优先验证这一步是否引入了空值或路径错误。`,
    "如果 10 分钟内定位不到根因，再考虑临时回滚到上一个稳定点做差异对比。"
  ];
}

export function buildFixPrompt(input: DebugInput) {
  return `你是一名资深调试助手，请帮我分析下面这条报错，并输出最小修改方案。\n\n报错文本：${input.errorText}\n报错场景：${scenarioLabels[input.scenario]}\n我刚做了什么：${input.whatChanged}\n技术栈：${input.stack ?? "未补充"}\n\n请按以下结构输出：\n1. 用人话解释报错\n2. 最可能的 3 个原因\n3. 建议我先看哪些文件和为什么\n4. 最小修复方案\n5. 哪些地方不要乱改\n6. 是否建议回滚到上一个稳定版本`;
}

export function buildRollbackAdvice(severity: DebugSeverity) {
  return severity === "high" || severity === "critical"
    ? "建议保留当前改动 diff 的前提下，优先回到最近一次可运行状态做对比，再逐步带回必要改动。"
    : "暂时不建议整仓回滚，先按最小范围排查最近改动，通常更快定位问题。";
}

export function buildDoNotTouch(): string[] {
  return [
    "不要在没定位根因前同时修改多个目录层级。",
    "不要把看起来相关的类型、接口、环境变量一起重写。",
    "不要为了“先跑起来”删除关键校验或兜底吞错。",
    "不要在缺少对比基线时直接大面积重构。"
  ];
}
