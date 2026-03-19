import type { HistoryItem, HistoryType } from "@/types/history";
import type { JsonValue } from "@/types/json";

export type RepositoryErrorCode =
  | "supabase_unavailable"
  | "insert_failed"
  | "query_failed"
  | "mapping_failed"
  | "not_found";

export type RepositoryUnavailable = {
  status: "unavailable";
  code: "supabase_unavailable";
  message: string;
};

export type RepositoryFailure = {
  status: "error";
  code: Exclude<RepositoryErrorCode, "supabase_unavailable" | "not_found">;
  message: string;
};

export type RepositoryNotFound = {
  status: "not_found";
  code: "not_found";
  message: string;
};

export type RepositorySuccess<T> = {
  status: "success";
  data: T;
};

export type RepositoryResult<T> =
  | RepositorySuccess<T>
  | RepositoryUnavailable
  | RepositoryNotFound
  | RepositoryFailure;

export type GenerationRow = {
  id: string;
  type: HistoryType;
  title: string;
  summary: string;
  preview: string;
  tags: string[];
  input_payload: JsonValue;
  output_payload: JsonValue;
  created_at: string;
  user_id: string | null;
  workspace_id: string | null;
};

export type SaveGenerationInput = {
  type: HistoryType;
  title: string;
  summary: string;
  preview: string;
  tags: string[];
  inputPayload: JsonValue;
  outputPayload: JsonValue;
  userId?: string | null;
  workspaceId?: string | null;
};

export type PersistedGenerationDetail = {
  id: string;
  type: HistoryType;
  title: string;
  summary: string;
  preview: string;
  tags: string[];
  createdAt: string;
  inputPayload: JsonValue;
  outputPayload: JsonValue;
  userId: string | null;
  workspaceId: string | null;
};

export type GenerationsRepository = {
  saveGeneration: (input: SaveGenerationInput) => Promise<RepositoryResult<{ id: string }>>;
  listGenerationHistory: (options: {
    limit?: number;
    type?: HistoryType;
    userId: string;
    workspaceId?: string | null;
  }) => Promise<RepositoryResult<HistoryItem[]>>;
  getGenerationById: (
    id: string,
    scope: {
      userId: string;
      workspaceId?: string | null;
    }
  ) => Promise<RepositoryResult<PersistedGenerationDetail>>;
};
