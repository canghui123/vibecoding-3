import { logServerWarning } from "@/lib/supabase/errors";
import {
  createChecklistGenerationRecord,
  createDebugGenerationRecord,
  createPrdGenerationRecord
} from "@/lib/supabase/mappers/generations";
import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import type { GenerationsRepository, SaveGenerationInput } from "@/lib/supabase/types";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";
import type { DebugInput, DebugOutput } from "@/types/debug";
import type { PrdInput, PrdOutput } from "@/types/prd";
import type { GenerationPersistenceContext } from "@/types/auth";
import type {
  GenerationDebugDetails,
  GenerationPersistenceState
} from "@/types/api";
import { generateArchitectureChecklist } from "@/lib/services/checklist-service";
import { analyzeDebugInputDetailed } from "@/lib/services/debug-service";
import { generatePrdFromIdeaDetailed } from "@/lib/services/prd-service";

type PersistenceOptions = {
  repository?: Pick<GenerationsRepository, "saveGeneration">;
  logger?: (payload: Record<string, unknown>) => void;
  timeoutMs?: number;
  context?: GenerationPersistenceContext;
  prdGenerator?: (input: PrdInput) => Promise<PrdOutput>;
  prdGeneratorDetailed?: (input: PrdInput) => Promise<{
    data: PrdOutput;
    debug: GenerationDebugDetails;
  }>;
  debugAnalyzer?: (input: DebugInput) => Promise<DebugOutput>;
  debugAnalyzerDetailed?: (input: DebugInput) => Promise<{
    data: DebugOutput;
    debug: GenerationDebugDetails;
  }>;
  checklistGenerator?: (input: ChecklistInput) => Promise<ChecklistOutput>;
};

export type GenerationExecutionResult<T> = {
  data: T;
  persistence: GenerationPersistenceState;
  debug?: GenerationDebugDetails;
};

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  let timer: NodeJS.Timeout | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Persistence timed out")), timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function persistGenerationBestEffort(
  input: SaveGenerationInput,
  options: PersistenceOptions = {}
) {
  const repository = options.repository ?? createGenerationsRepository();
  const logger = options.logger ?? ((payload: Record<string, unknown>) => logServerWarning("generation.persistence", payload));
  const timeoutMs = options.timeoutMs ?? 1500;
  const context = options.context ?? {
    mode: "anonymous" as const,
    userId: null,
    workspaceId: null
  };

  // Anonymous mode keeps the product usable, but private history only exists for authenticated users.
  if (context.mode !== "authenticated") {
    return {
      status: "skipped" as const
    };
  }

  const payload: SaveGenerationInput = {
    ...input,
    userId: context.userId,
    workspaceId: context.workspaceId
  };

  try {
    const result = await withTimeout(repository.saveGeneration(payload), timeoutMs);

    if (result.status === "success") {
      return {
        status: "saved" as const,
        id: result.data.id
      };
    }

    if (result.status === "unavailable") {
      return {
        status: "skipped" as const
      };
    }

    logger({
      type: payload.type,
      code: result.code,
      reason: result.message
    });

    return {
      status: "failed" as const
    };
  } catch (error) {
    logger({
      type: payload.type,
      code: "insert_failed",
      reason: error instanceof Error ? error.message : "unknown"
    });

    return {
      status: "failed" as const
    };
  }
}

function mapPersistenceStatus(
  status: Awaited<ReturnType<typeof persistGenerationBestEffort>>["status"]
): GenerationPersistenceState {
  switch (status) {
    case "saved":
      return "saved";
    case "skipped":
      return "skipped";
    case "failed":
      return "failed";
    default:
      return "unknown";
  }
}

export async function executePrdGenerationDetailed(
  input: PrdInput,
  options: PersistenceOptions = {}
): Promise<GenerationExecutionResult<PrdOutput>> {
  const generated = options.prdGeneratorDetailed
    ? await options.prdGeneratorDetailed(input)
    : options.prdGenerator
      ? {
          data: await options.prdGenerator(input)
        }
      : await generatePrdFromIdeaDetailed(input);
  const persistence = await persistGenerationBestEffort(
    createPrdGenerationRecord(input, generated.data),
    options
  );

  return {
    data: generated.data,
    persistence: mapPersistenceStatus(persistence.status),
    debug: "debug" in generated ? generated.debug : undefined
  };
}

export async function executePrdGeneration(
  input: PrdInput,
  options: PersistenceOptions = {}
): Promise<PrdOutput> {
  return (await executePrdGenerationDetailed(input, options)).data;
}

export async function executeDebugAnalysisDetailed(
  input: DebugInput,
  options: PersistenceOptions = {}
): Promise<GenerationExecutionResult<DebugOutput>> {
  const analyzed = options.debugAnalyzerDetailed
    ? await options.debugAnalyzerDetailed(input)
    : options.debugAnalyzer
      ? {
          data: await options.debugAnalyzer(input)
        }
      : await analyzeDebugInputDetailed(input);
  const persistence = await persistGenerationBestEffort(
    createDebugGenerationRecord(input, analyzed.data),
    options
  );

  return {
    data: analyzed.data,
    persistence: mapPersistenceStatus(persistence.status),
    debug: "debug" in analyzed ? analyzed.debug : undefined
  };
}

export async function executeDebugAnalysis(
  input: DebugInput,
  options: PersistenceOptions = {}
): Promise<DebugOutput> {
  return (await executeDebugAnalysisDetailed(input, options)).data;
}

export async function executeChecklistGenerationDetailed(
  input: ChecklistInput,
  options: PersistenceOptions = {}
): Promise<GenerationExecutionResult<ChecklistOutput>> {
  const result = await (options.checklistGenerator ?? generateArchitectureChecklist)(input);
  const persistence = await persistGenerationBestEffort(createChecklistGenerationRecord(input, result), options);

  return {
    data: result,
    persistence: mapPersistenceStatus(persistence.status)
  };
}

export async function executeChecklistGeneration(
  input: ChecklistInput,
  options: PersistenceOptions = {}
): Promise<ChecklistOutput> {
  return (await executeChecklistGenerationDetailed(input, options)).data;
}
