import type {
  ApiErrorCode,
  ApiResponse,
  ApiResponseMeta
} from "@/types/api";

type PostJsonOptions = {
  signal?: AbortSignal;
};

type JsonResponseEnvelope<T> = {
  data: T;
  meta?: ApiResponseMeta;
};

export class ApiRequestError extends Error {
  code: ApiErrorCode;
  issues?: string[];
  meta?: ApiResponseMeta;
  receivedResponse: boolean;

  constructor(
    message: string,
    options: {
      code?: ApiErrorCode;
      issues?: string[];
      meta?: ApiResponseMeta;
      receivedResponse: boolean;
    }
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.code = options.code ?? "unknown";
    this.issues = options.issues;
    this.meta = options.meta;
    this.receivedResponse = options.receivedResponse;
  }
}

export function isAbortLikeError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

export async function postJsonWithMeta<TInput, TOutput>(
  url: string,
  payload: TInput,
  options: PostJsonOptions = {}
): Promise<JsonResponseEnvelope<TOutput>> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: options.signal
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      throw error;
    }

    throw new ApiRequestError("请求失败，请稍后再试。", {
      code: "unknown",
      receivedResponse: false
    });
  }

  let json: ApiResponse<TOutput>;

  try {
    json = (await response.json()) as ApiResponse<TOutput>;
  } catch {
    throw new ApiRequestError("服务返回异常，请稍后再试。", {
      code: "unknown",
      receivedResponse: true
    });
  }

  if (!json.success) {
    throw new ApiRequestError(json.error.message, {
      code: json.error.code,
      issues: json.error.issues,
      meta: json.error.meta,
      receivedResponse: true
    });
  }

  return {
    data: json.data,
    meta: json.meta
  };
}

export async function postJson<TInput, TOutput>(
  url: string,
  payload: TInput,
  options: PostJsonOptions = {}
): Promise<TOutput> {
  const response = await postJsonWithMeta<TInput, TOutput>(url, payload, options);
  return response.data;
}
