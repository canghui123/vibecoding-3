import type { Metadata } from "next";

import { LeadCapturePage } from "@/features/leads/lead-capture-page";

export const metadata: Metadata = {
  title: "获取内测资格",
  description: "留下你的联系方式和最想解决的问题，优先加入 Vibe Coding 护航员的首批内测试用。"
};

export default async function ContactPageRoute({
  searchParams
}: {
  searchParams?: Promise<{ source?: string | string[] }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const source = Array.isArray(resolvedSearchParams?.source)
    ? resolvedSearchParams?.source[0]
    : resolvedSearchParams?.source;

  return <LeadCapturePage source={source?.trim() || "website"} />;
}
