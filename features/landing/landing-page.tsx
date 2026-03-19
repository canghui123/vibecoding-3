import Link from "next/link";
import { ArrowRight, Bug, ClipboardCheck, LayoutPanelLeft, Sparkle, Target, Wrench } from "lucide-react";

import { GlassCard } from "@/components/shared/glass-card";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { LandingAnalytics } from "@/features/landing/landing-analytics";
import { LandingCtaButton } from "@/features/landing/landing-cta-button";

const painPoints = [
  {
    title: "想法很多，但一交给 AI 就越做越偏",
    description:
      "你脑子里知道自己要什么，但说不清边界、优先级和页面结构，AI 很容易越写越散。"
  },
  {
    title: "一报错就卡住，不知道该改哪里",
    description:
      "很多问题不是不会写代码，而是不知道报错到底是环境问题、依赖问题，还是逻辑问题。"
  },
  {
    title: "原型能跑，但不敢真正上线",
    description:
      "能做出页面，不等于项目结构是稳的；能点开功能，也不等于后面不会烂尾。"
  }
];

const featureCards = [
  {
    icon: Sparkle,
    title: "把一句模糊想法，变成 AI 真能执行的结构化方案",
    description:
      "输出项目概述、用户画像、功能拆解、页面清单、验收标准，以及可直接复制给 Codex 的提示词。",
    cta: "立即试用 PRD 翻译器",
    href: "/prd" as const
  },
  {
    icon: Bug,
    title: "把看不懂的报错，翻译成你能执行的修复步骤",
    description:
      "不只是解释错误，还会告诉你先查什么、别乱改什么，以及可以直接复制给 AI 的修复指令。",
    cta: "试试 Debug 救急站",
    href: "/debug" as const
  },
  {
    icon: ClipboardCheck,
    title: "在写代码之前，先知道项目结构、风险和上线缺口",
    description:
      "给你推荐技术栈、目录结构、开发 checklist、上线 checklist 和关键风险提醒。",
    cta: "立即试用架构清单",
    href: "/checklist" as const
  }
];

const previewCards = [
  {
    title: "从一句想法，到可执行 PRD",
    eyebrow: "PRD",
    lines: ["用户是谁", "先做哪几个功能", "页面怎么拆", "验收标准怎么写", "可直接复制给 Codex 的 Prompt"],
    outro: "不是只给灵感，而是给你下一步可以直接动手的结果。"
  },
  {
    title: "从一段报错，到排查顺序和修复建议",
    eyebrow: "Debug",
    lines: ["这是什么问题", "最可能的原因", "优先排查哪一步", "哪些地方不要乱改", "可复制给 AI 的修复 Prompt"],
    outro: "先把报错翻译成人话，再决定怎么修。"
  },
  {
    title: "从想上线，到知道自己还缺什么",
    eyebrow: "Checklist",
    lines: ["推荐技术栈", "推荐目录结构", "上线前 checklist", "风险提醒", "后期最容易烂尾的地方"],
    outro: "先把坑看清楚，再决定怎么继续做。"
  }
];

const workflowSteps = [
  {
    step: "01",
    title: "输入你的想法、报错，或项目类型",
    description: "不需要先会写标准 PRD，也不用先懂复杂技术术语。"
  },
  {
    step: "02",
    title: "拿到结构化输出结果",
    description: "从需求、排障到架构边界，都先被整理成可以继续执行的结果。"
  },
  {
    step: "03",
    title: "继续试用，或者留下联系方式获取内测支持",
    description: "先跑通你最卡的一步，再决定要不要继续深入。"
  }
];

const audienceCards = [
  "正在用 AI 做产品的个人开发者 / OPC / 独立开发者",
  "想做工具站、网站、小产品，但一到报错和结构设计就容易卡住的人",
  "看了很多 Vibe Coding 内容，想真正从 0 开始做出第一个产品的人"
];

const faqs = [
  {
    q: "这是 AI IDE 吗？",
    a: "不是。它不是替代 Codex、Cursor、Claude Code 这类工具，而是帮你把“要做什么、为什么报错、怎么上线”先梳理清楚。"
  },
  {
    q: "我不会写代码，能用吗？",
    a: "可以。首版重点就是让不会写代码、或者刚入门的人，也能把想法、报错和结构问题说清楚。"
  },
  {
    q: "要先注册登录吗？",
    a: "不用。你可以先直接试用核心功能。登录和历史记录能力可以后续再用。"
  },
  {
    q: "我适合先试哪个功能？",
    a: "如果你还在想做什么，先试 PRD；如果你已经卡在报错里，先试 Debug；如果你准备继续做下去，先试架构清单。"
  }
];

const audienceTags = ["个人开发者", "OPC", "独立开发者", "Vibe Coding 小白"];

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingAnalytics />

      <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-4 py-6 lg:px-6 xl:px-8">
        <Link href="/" className="inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
          Vibe Coding 护航员
        </Link>
        <div className="hidden items-center gap-3 sm:flex">
          <Button asChild variant="ghost" size="sm">
            <Link href="/contact?source=landing_header">获取内测资格</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/debug">试试 Debug 救急站</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/prd">立即试用 PRD 翻译器</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1320px] space-y-24 px-4 pb-16 pt-6 lg:px-6 xl:px-8">
        <section className="relative overflow-hidden rounded-[40px] border border-white/80 bg-hero-grid px-6 py-12 shadow-glass lg:px-12 lg:py-16">
          <div className="absolute inset-0 bg-grid-overlay opacity-50" />
          <div className="relative grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-medium text-slate-700 shadow-soft">
                <Target className="h-4 w-4" />
                面向小红书场景的 Vibe Coding 中间层工具
              </div>
              <div className="space-y-5">
                <h1 className="max-w-4xl text-balance text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                  把你的 Vibe Coding 想法，直接变成可执行方案
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-700">
                  不会写 PRD、看不懂报错、担心项目越做越乱？先试用这套工具，把想法、排障和上线清单一次梳理清楚。
                </p>
                <div className="flex flex-wrap gap-2 text-sm text-slate-700">
                  {audienceTags.map((item) => (
                    <span key={item} className="rounded-full bg-white/82 px-4 py-2 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <LandingCtaButton href="/prd" placement="hero_prd">
                    立即试用 PRD 翻译器
                    <ArrowRight className="h-4 w-4" />
                  </LandingCtaButton>
                  <LandingCtaButton href="/debug" placement="hero_debug" variant="secondary">
                    试试 Debug 救急站
                  </LandingCtaButton>
                  <LandingCtaButton href="/contact" placement="hero_lead" variant="ghost">
                    获取内测资格 / 留下联系方式
                  </LandingCtaButton>
                </div>
                <p className="text-sm leading-7 text-slate-600">
                  不用先登录，先试用核心功能。适合正在用 AI 做产品的个人开发者、OPC、独立开发者，也适合刚想入门的小白。
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {[
                { label: "5 秒看懂", value: "产品翻译、Debug 护航、上线防坑" },
                { label: "首版主路径", value: "免登录试用 PRD / Debug / Checklist" },
                { label: "首版目标", value: "先让你试，再决定要不要更深协作" }
              ].map((item) => (
                <GlassCard key={item.label} className="p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{item.label}</p>
                  <p className="mt-3 text-lg font-semibold text-foreground">{item.value}</p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <GlassCard className="space-y-3 p-8 lg:p-10">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">一句话定位补充</p>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">这不是另一个 AI IDE。</h2>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              它更像是你的产品翻译层、Debug 护航层、上线防坑层。
            </p>
          </GlassCard>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Pain Points"
            title="你不是不会做产品，你只是经常被这 3 件事卡住"
            description="很多人不是没想法，也不是不会写代码，而是在需求表达、排障和上线边界上被拖住。"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {painPoints.map((item) => (
              <GlassCard key={item.title} className="space-y-4">
                <div className="w-fit rounded-full bg-slate-950/5 p-3 text-slate-700">
                  <Wrench className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Core Features"
            title="先把问题说清，再让 AI 动手"
            description="首版只做最容易带来实际帮助的三条链路，让你先跑通第一轮试用。"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {featureCards.map((item) => {
              const Icon = item.icon;

              return (
                <GlassCard key={item.title} className="space-y-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-white shadow-soft">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                  </div>
                  <LandingCtaButton href={item.href} placement={`feature_${item.href.replace("/", "")}`} variant="secondary" size="sm">
                    {item.cta}
                  </LandingCtaButton>
                </GlassCard>
              );
            })}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Preview"
            title="先看看你能拿到什么结果"
            description="不是多一个聊天框，而是让你在动手之前就看到下一步怎么推进。"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {previewCards.map((item) => (
              <GlassCard key={item.title} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-slate-900/5 px-3 py-1 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {item.eyebrow}
                  </span>
                  <span className="text-xs text-muted-foreground">示例结果</span>
                </div>
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <div className="rounded-[22px] bg-white/78 p-4">
                    <ul className="space-y-3 text-sm leading-7 text-slate-700">
                      {item.lines.map((line) => (
                        <li key={line}>- {line}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm leading-7 text-muted-foreground">{item.outro}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Workflow"
            title="3 步开始试用"
            description="先试，先拿到结果，再决定要不要继续深入。"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {workflowSteps.map((item) => (
              <GlassCard key={item.step} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {item.step}
                  </span>
                  <LayoutPanelLeft className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Audience"
            title="这套工具更适合这些人"
            description="不是给所有人一锅端，而是先服务最容易卡在需求、报错和结构边界上的这批人。"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {audienceCards.map((item) => (
              <GlassCard key={item} className="space-y-3">
                <p className="text-sm font-semibold text-foreground">{item}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            eyebrow="Waitlist"
            title="想更快把产品做出来？先留下联系方式"
            description="你可以先直接试用。如果你希望获取内测资格、模板包、后续更新通知，或者更完整的方案支持，可以先留下联系方式。"
          />
          <GlassCard className="space-y-5 p-8 lg:p-10">
            <div className="flex flex-wrap gap-3">
              <LandingCtaButton href="/contact" placement="lead_contact" variant="secondary">
                留下联系方式
              </LandingCtaButton>
              <LandingCtaButton href="/contact" placement="lead_template" variant="ghost">
                获取模板包
              </LandingCtaButton>
              <LandingCtaButton href="/contact" placement="lead_beta" variant="ghost">
                加入内测名单
              </LandingCtaButton>
            </div>
            <p className="text-sm leading-7 text-muted-foreground">
              我们会优先把新的模板、能力更新和内测信息发给你。
            </p>
          </GlassCard>
        </section>

        <section className="space-y-8">
          <SectionHeader eyebrow="FAQ" title="一些你大概率会先问的问题。" />
          <div className="grid gap-4 lg:grid-cols-2">
            {faqs.map((item) => (
              <GlassCard key={item.q} className="space-y-3">
                <h3 className="text-base font-semibold text-foreground">{item.q}</h3>
                <p className="text-sm leading-7 text-muted-foreground">{item.a}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        <section className="rounded-[40px] border border-white/80 bg-slate-950 px-6 py-10 text-white shadow-glass lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.18em] text-white/60">CTA</p>
              <h2 className="text-3xl font-semibold tracking-tight">
                先试一次，你就知道这是不是你现在最缺的那一层。
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-white/72">
                先试 PRD、Debug 或架构清单中的任意一个，再决定要不要继续更深的协作和内测支持。
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LandingCtaButton href="/prd" placement="footer_prd" variant="secondary" size="lg">
                立即试用 PRD 翻译器
              </LandingCtaButton>
              <LandingCtaButton href="/debug" placement="footer_debug" variant="ghost" size="lg" className="border border-white/12 text-white hover:bg-white/10 hover:text-white">
                试试 Debug 救急站
              </LandingCtaButton>
              <LandingCtaButton href="/contact" placement="footer_contact" variant="ghost" size="lg" className="border border-white/12 text-white hover:bg-white/10 hover:text-white">
                留下联系方式
              </LandingCtaButton>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
