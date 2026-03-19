import type { SupabaseClient } from "@supabase/supabase-js";

import { createNotFoundResult, createUnavailableResult, createRepositoryError } from "@/lib/supabase/errors";
import { mapGenerationRowToDetail, mapGenerationRowToHistoryItem } from "@/lib/supabase/mappers/generations";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  GenerationRow,
  GenerationsRepository,
  PersistedGenerationDetail,
  RepositoryResult,
  SaveGenerationInput
} from "@/lib/supabase/types";
import type { HistoryItem, HistoryType } from "@/types/history";

type RepositoryOptions = {
  publicClient?: SupabaseClient | null;
  adminClient?: SupabaseClient | null;
};

const TABLE_NAME = "generations";
const SELECT_FIELDS =
  "id, type, title, summary, preview, tags, input_payload, output_payload, created_at, user_id, workspace_id";

export function createGenerationsRepository(
  options: RepositoryOptions = {}
): GenerationsRepository {
  // The repository never infers session or user scope on its own.
  // Callers must pass the authenticated user context explicitly.
  const publicClient =
    Object.prototype.hasOwnProperty.call(options, "publicClient")
      ? options.publicClient ?? null
      : createSupabaseServerClient();
  const adminClient =
    Object.prototype.hasOwnProperty.call(options, "adminClient")
      ? options.adminClient ?? null
      : null;
  const readClient = adminClient ?? publicClient;
  const writeClient = adminClient ?? publicClient;

  async function saveGeneration(
    input: SaveGenerationInput
  ): Promise<RepositoryResult<{ id: string }>> {
    if (!writeClient) {
      return createUnavailableResult();
    }

    try {
      const { data, error } = await writeClient
        .from(TABLE_NAME)
        .insert({
          type: input.type,
          title: input.title,
          summary: input.summary,
          preview: input.preview,
          tags: input.tags,
          input_payload: input.inputPayload,
          output_payload: input.outputPayload,
          user_id: input.userId ?? null,
          workspace_id: input.workspaceId ?? null
        })
        .select("id")
        .single<{ id: string }>();

      if (error || !data?.id) {
        return createRepositoryError("insert_failed", "Generation persistence failed.");
      }

      return {
        status: "success",
        data: {
          id: data.id
        }
      };
    } catch {
      return createRepositoryError("insert_failed", "Generation persistence failed.");
    }
  }

  async function listGenerationHistory(options: {
    limit?: number;
    type?: HistoryType;
    userId: string;
    workspaceId?: string | null;
  }): Promise<RepositoryResult<HistoryItem[]>> {
    if (!readClient) {
      return createUnavailableResult();
    }

    try {
      let query = readClient
        .from(TABLE_NAME)
        .select(SELECT_FIELDS)
        .eq("user_id", options.userId)
        .order("created_at", { ascending: false })
        .limit(options.limit ?? 40);

      if (options.type) {
        query = query.eq("type", options.type);
      }

      if (options.workspaceId) {
        query = query.eq("workspace_id", options.workspaceId);
      }

      const { data, error } = await query.returns<GenerationRow[]>();

      if (error) {
        return createRepositoryError("query_failed", "History query failed.");
      }

      try {
        return {
          status: "success",
          data: (data ?? []).map(mapGenerationRowToHistoryItem)
        };
      } catch {
        return createRepositoryError("mapping_failed", "History mapping failed.");
      }
    } catch {
      return createRepositoryError("query_failed", "History query failed.");
    }
  }

  async function getGenerationById(
    id: string,
    scope: {
      userId: string;
      workspaceId?: string | null;
    }
  ): Promise<RepositoryResult<PersistedGenerationDetail>> {
    if (!readClient) {
      return createUnavailableResult();
    }

    try {
      let query = readClient
        .from(TABLE_NAME)
        .select(SELECT_FIELDS)
        .eq("id", id)
        .eq("user_id", scope.userId);

      if (scope.workspaceId) {
        query = query.eq("workspace_id", scope.workspaceId);
      }

      const { data, error } = await query.maybeSingle().returns<GenerationRow | null>();

      if (error) {
        return createRepositoryError("query_failed", "Generation detail query failed.");
      }

      if (!data) {
        return createNotFoundResult();
      }

      try {
        return {
          status: "success",
          data: mapGenerationRowToDetail(data)
        };
      } catch {
        return createRepositoryError("mapping_failed", "Generation detail mapping failed.");
      }
    } catch {
      return createRepositoryError("query_failed", "Generation detail query failed.");
    }
  }

  return {
    saveGeneration,
    listGenerationHistory,
    getGenerationById
  };
}
