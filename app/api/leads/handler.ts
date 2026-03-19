import { getUserFacingErrorMessage } from "@/lib/errors/user-facing";
import { captureServerException } from "@/lib/monitoring/sentry";
import { successResponse, errorResponse } from "@/lib/server/api";
import { submitLeadCapture } from "@/lib/services/lead-capture-service";
import type { LeadCaptureInput, LeadCaptureOutput } from "@/types/lead";

type LeadCaptureHandlerDeps = {
  executor?: (input: LeadCaptureInput) => Promise<LeadCaptureOutput>;
};

export async function handleLeadCaptureRequest(
  input: LeadCaptureInput,
  deps: LeadCaptureHandlerDeps = {}
) {
  try {
    const result = await (deps.executor ?? submitLeadCapture)(input);
    return successResponse(result);
  } catch (error) {
    await captureServerException("lead.capture", error, {
      route: "/api/leads"
    });

    return errorResponse(getUserFacingErrorMessage(error, "留资通道暂时不可用，请稍后再试。"));
  }
}
