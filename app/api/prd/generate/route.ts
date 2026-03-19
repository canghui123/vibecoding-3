import { ZodError } from "zod";

import { handlePrdGenerateRequest } from "@/app/api/prd/generate/handler";
import { captureServerException } from "@/lib/monitoring/sentry";
import { errorResponse, validationErrorResponse } from "@/lib/server/api";
import { prdInputSchema } from "@/lib/validators/prd";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = prdInputSchema.safeParse(payload);

    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    return handlePrdGenerateRequest(parsed.data);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    await captureServerException("prd.generate.route", error, {
      route: "/api/prd/generate"
    });

    return errorResponse("PRD 生成失败，请稍后再试。", 500, undefined, "unknown");
  }
}
