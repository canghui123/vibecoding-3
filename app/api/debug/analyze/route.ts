import { ZodError } from "zod";

import { handleDebugAnalyzeRequest } from "@/app/api/debug/analyze/handler";
import { captureServerException } from "@/lib/monitoring/sentry";
import { errorResponse, validationErrorResponse } from "@/lib/server/api";
import { debugInputSchema } from "@/lib/validators/debug";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = debugInputSchema.safeParse(payload);

    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    return handleDebugAnalyzeRequest(parsed.data);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    await captureServerException("debug.analyze.route", error, {
      route: "/api/debug/analyze"
    });

    return errorResponse("报错分析失败，请稍后再试。", 500, undefined, "unknown");
  }
}
