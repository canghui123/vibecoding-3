import { createLeadSubmission } from "@/lib/supabase/repositories/lead-submissions-repository";
import type { LeadCaptureInput, LeadCaptureOutput } from "@/types/lead";

export async function submitLeadCapture(input: LeadCaptureInput): Promise<LeadCaptureOutput> {
  const result = await createLeadSubmission(input);

  if (result.status === "unavailable") {
    throw new Error("留资通道暂时不可用，请稍后再试。");
  }

  if (result.status === "error") {
    throw new Error("提交失败，请稍后再试，或直接备注你的微信 / 邮箱后重新提交。");
  }

  return {
    accepted: true,
    message: "已收到，我们会把后续内测/模板信息发给你。"
  };
}
