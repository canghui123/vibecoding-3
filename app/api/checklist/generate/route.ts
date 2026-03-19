import { ZodError } from "zod";

import { handleChecklistGenerateRequest } from "@/app/api/checklist/generate/handler";
import { captureServerException } from "@/lib/monitoring/sentry";
import { errorResponse, validationErrorResponse } from "@/lib/server/api";
import { checklistInputSchema } from "@/lib/validators/checklist";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = checklistInputSchema.safeParse(payload);

    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    return handleChecklistGenerateRequest(parsed.data);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    await captureServerException("checklist.generate.route", error, {
      route: "/api/checklist/generate"
    });

    return errorResponse("架构清单生成失败，请稍后再试。");
  }
}
