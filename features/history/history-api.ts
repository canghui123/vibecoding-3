import type { ApiResponse } from "@/types/api";
import type { HistoryDetailResponse, HistoryListResponse } from "@/types/history";

export async function fetchHistoryList(): Promise<HistoryListResponse> {
  try {
    const response = await fetch("/api/history", {
      method: "GET",
      cache: "no-store"
    });
    const json = (await response.json()) as ApiResponse<HistoryListResponse>;

    if (!json.success) {
      return {
        status: "error",
        items: []
      };
    }

    return json.data;
  } catch {
    return {
      status: "error",
      items: []
    };
  }
}

export async function fetchHistoryDetail(id: string): Promise<HistoryDetailResponse> {
  try {
    const response = await fetch(`/api/history/${id}`, {
      method: "GET",
      cache: "no-store"
    });
    const json = (await response.json()) as ApiResponse<HistoryDetailResponse>;

    if (!json.success) {
      return {
        status: "error",
        item: null
      };
    }

    return json.data;
  } catch {
    return {
      status: "error",
      item: null
    };
  }
}
