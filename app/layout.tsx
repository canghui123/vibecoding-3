import type { Metadata } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";

import "@/app/globals.css";
import { AnalyticsProvider } from "@/components/providers/analytics-provider";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-geist-sans"
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono"
});

function readMetadataBase() {
  const candidate =
    process.env.NEXT_PUBLIC_CANONICAL_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!candidate) {
    return undefined;
  }

  try {
    return new URL(candidate);
  } catch {
    return undefined;
  }
}

const metadataBase = readMetadataBase();
const description =
  "把 PRD、Debug 和架构清单翻译成 AI 真能执行的输入，帮助独立开发者更稳地从想法走到上线。";

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "Vibe Coding 护航员",
    template: "%s | Vibe Coding 护航员"
  },
  description,
  alternates: metadataBase ? { canonical: "/" } : undefined,
  openGraph: {
    title: "Vibe Coding 护航员",
    description,
    type: "website",
    locale: "zh_CN",
    siteName: "Vibe Coding 护航员"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </body>
    </html>
  );
}
