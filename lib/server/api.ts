import { NextResponse } from "next/server";
import type { ZodError } from "zod";

import type {
  ApiErrorCode,
  ApiErrorResponse,
  ApiResponseMeta,
  ApiSuccessResponse
} from "@/types/api";

export function successResponse<T>(data: T, meta?: ApiResponseMeta) {
  return NextResponse.json<ApiSuccessResponse<T>>({
    success: true,
    data,
    meta
  });
}

export function errorResponse(
  message: string,
  status = 500,
  issues?: string[],
  code: ApiErrorCode = "unknown",
  meta?: ApiResponseMeta
) {
  return NextResponse.json<ApiErrorResponse>(
    {
      success: false,
      error: {
        message,
        issues,
        code,
        meta
      }
    },
    { status }
  );
}

export function validationErrorResponse(error: ZodError) {
  return errorResponse(
    "请求参数校验失败，请检查输入内容。",
    400,
    error.issues.map((issue) => issue.message),
    "validation_error"
  );
}
