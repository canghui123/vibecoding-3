import type { JsonValue } from "@/types/json";

export const HISTORY_TYPES = ["prd", "debug", "checklist"] as const;

export type HistoryType = (typeof HISTORY_TYPES)[number];

export type HistoryItem = {
  id: string;
  type: HistoryType;
  title: string;
  summary: string;
  createdAt: string;
  tags: string[];
  preview: string;
};

export type HistoryListStatus = "available" | "unauthenticated" | "unavailable" | "error";

export type HistoryListResponse = {
  status: HistoryListStatus;
  items: HistoryItem[];
};

export type HistoryDetail = {
  id: string;
  type: HistoryType;
  title: string;
  summary: string;
  preview: string;
  tags: string[];
  createdAt: string;
  inputPayload: JsonValue;
  outputPayload: JsonValue;
};

export type HistoryDetailStatus =
  | "success"
  | "unauthenticated"
  | "unavailable"
  | "not_found"
  | "error";

export type HistoryDetailResponse =
  | {
      status: "success";
      item: HistoryDetail;
    }
  | {
      status: Exclude<HistoryDetailStatus, "success">;
      item: null;
    };

export type HistoryDetailViewState = {
  status: "idle" | "loading" | HistoryDetailStatus;
  item: HistoryDetail | null;
};
