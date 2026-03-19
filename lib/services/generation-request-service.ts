import {
  executeChecklistGeneration,
  executeChecklistGenerationDetailed,
  executeDebugAnalysis,
  executeDebugAnalysisDetailed,
  executePrdGeneration,
  executePrdGenerationDetailed,
  type GenerationExecutionResult
} from "@/lib/services/generation-workflows";
import { createGenerationsRepository } from "@/lib/supabase/repositories/generations-repository";
import {
  createGenerationPersistenceContext,
  createSupabaseServerAuthClient,
  getAuthenticatedUserContext
} from "@/lib/supabase/server-auth";
import type { ChecklistInput, ChecklistOutput } from "@/types/checklist";
import type { DebugInput, DebugOutput } from "@/types/debug";
import type { PrdInput, PrdOutput } from "@/types/prd";

export async function executePrdGenerationForCurrentUser(
  input: PrdInput
): Promise<PrdOutput> {
  return (await executePrdGenerationForCurrentUserDetailed(input)).data;
}

export async function executePrdGenerationForCurrentUserDetailed(
  input: PrdInput
): Promise<GenerationExecutionResult<PrdOutput>> {
  const authClient = await createSupabaseServerAuthClient();
  const sessionState = await getAuthenticatedUserContext({
    client: authClient
  });

  return executePrdGenerationDetailed(input, {
    context: createGenerationPersistenceContext(sessionState),
    repository: authClient
      ? createGenerationsRepository({
          publicClient: authClient,
          adminClient: null
        })
      : undefined
  });
}

export async function executeDebugAnalysisForCurrentUser(
  input: DebugInput
): Promise<DebugOutput> {
  return (await executeDebugAnalysisForCurrentUserDetailed(input)).data;
}

export async function executeDebugAnalysisForCurrentUserDetailed(
  input: DebugInput
): Promise<GenerationExecutionResult<DebugOutput>> {
  const authClient = await createSupabaseServerAuthClient();
  const sessionState = await getAuthenticatedUserContext({
    client: authClient
  });

  return executeDebugAnalysisDetailed(input, {
    context: createGenerationPersistenceContext(sessionState),
    repository: authClient
      ? createGenerationsRepository({
          publicClient: authClient,
          adminClient: null
        })
      : undefined
  });
}

export async function executeChecklistGenerationForCurrentUser(
  input: ChecklistInput
): Promise<ChecklistOutput> {
  return (await executeChecklistGenerationForCurrentUserDetailed(input)).data;
}

export async function executeChecklistGenerationForCurrentUserDetailed(
  input: ChecklistInput
): Promise<GenerationExecutionResult<ChecklistOutput>> {
  const authClient = await createSupabaseServerAuthClient();
  const sessionState = await getAuthenticatedUserContext({
    client: authClient
  });

  return executeChecklistGenerationDetailed(input, {
    context: createGenerationPersistenceContext(sessionState),
    repository: authClient
      ? createGenerationsRepository({
          publicClient: authClient,
          adminClient: null
        })
      : undefined
  });
}
