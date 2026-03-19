import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LeadCaptureInput } from "@/types/lead";

type LeadSubmissionRow = {
  name: string;
  contact: string;
  problem: string;
  source: string;
};

export async function createLeadSubmission(input: LeadCaptureInput) {
  const supabase = createSupabaseServerClient();

  if (!supabase) {
    return {
      status: "unavailable" as const
    };
  }

  const payload: LeadSubmissionRow = {
    name: input.name,
    contact: input.contact,
    problem: input.problem,
    source: input.source?.trim() || "website"
  };

  const { error } = await supabase.from("lead_submissions").insert(payload);

  if (error) {
    return {
      status: "error" as const
    };
  }

  return {
    status: "success" as const
  };
}
