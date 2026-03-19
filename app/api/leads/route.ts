import { ZodError } from "zod";

import { handleLeadCaptureRequest } from "@/app/api/leads/handler";
import { captureServerException } from "@/lib/monitoring/sentry";
import { errorResponse, validationErrorResponse } from "@/lib/server/api";
import { leadCaptureSchema } from "@/lib/validators/lead";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = leadCaptureSchema.safeParse(payload);

    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    return handleLeadCaptureRequest(parsed.data);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    await captureServerException("lead.capture.route", error, {
      route: "/api/leads"
    });

    return errorResponse("留资通道暂时不可用，请稍后再试。");
  }
}
