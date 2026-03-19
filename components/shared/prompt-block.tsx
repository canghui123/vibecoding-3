import { CodeBlockCard } from "@/components/shared/code-block-card";

type PromptBlockProps = {
  title?: string;
  prompt: string;
};

export function PromptBlock({ title = "可直接复制的 Prompt", prompt }: PromptBlockProps) {
  return <CodeBlockCard title={title} code={prompt} languageLabel="PROMPT" />;
}
