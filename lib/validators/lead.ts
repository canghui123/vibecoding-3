import { z } from "zod";

export const leadCaptureSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "请填写你的称呼。")
    .max(40, "称呼尽量控制在 40 个字符以内。"),
  contact: z
    .string()
    .trim()
    .min(2, "请填写微信或邮箱，方便我们联系你。")
    .max(120, "联系方式尽量控制在 120 个字符以内。"),
  problem: z
    .string()
    .trim()
    .min(8, "请简单描述你最想解决的问题。")
    .max(500, "问题描述尽量控制在 500 个字符以内。"),
  source: z
    .string()
    .trim()
    .max(64, "来源标记过长。")
    .optional()
});
