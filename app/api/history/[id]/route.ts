import { z } from "zod";

import { errorResponse } from "@/lib/server/api";
import { handleHistoryDetailRequest } from "@/app/api/history/[id]/handler";

const paramsSchema = z.object({
  id: z.string().min(1, "缺少记录 ID")
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const parsed = paramsSchema.safeParse(params);

  if (!parsed.success) {
    return errorResponse(
      "请求参数校验失败，请检查记录 ID。",
      400,
      parsed.error.issues.map((issue) => issue.message)
    );
  }

  return handleHistoryDetailRequest(parsed.data.id);
}
