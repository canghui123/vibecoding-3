import type { ApiErrorCode, GenerationDebugDetails } from "@/types/api";

type UserFacingErrorOptions = {
  code?: ApiErrorCode;
  status?: number;
  debugDetails?: GenerationDebugDetails;
};

export class UserFacingError extends Error {
  code: ApiErrorCode;
  status: number;
  debugDetails?: GenerationDebugDetails;

  constructor(message: string, options: UserFacingErrorOptions = {}) {
    super(message);
    this.name = "UserFacingError";
    this.code = options.code ?? "unknown";
    this.status = options.status ?? 500;
    this.debugDetails = options.debugDetails;
  }
}

export function getUserFacingErrorMessage(error: unknown, fallback: string) {
  return error instanceof UserFacingError ? error.message : fallback;
}

export function getUserFacingErrorCode(error: unknown, fallback: ApiErrorCode = "unknown") {
  return error instanceof UserFacingError ? error.code : fallback;
}

export function getUserFacingErrorStatus(error: unknown, fallback = 500) {
  return error instanceof UserFacingError ? error.status : fallback;
}

export function getUserFacingErrorDebugDetails(error: unknown) {
  return error instanceof UserFacingError ? error.debugDetails : undefined;
}
