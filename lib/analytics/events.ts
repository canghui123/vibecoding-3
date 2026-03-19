export const analyticsEvents = {
  landingView: "landing_view",
  clickPrimaryCta: "click_primary_cta",
  startPrdGeneration: "start_prd_generation",
  prdGenerationSuccess: "prd_generation_success",
  prdGenerationFailed: "prd_generation_failed",
  startDebugAnalysis: "start_debug_analysis",
  debugAnalysisSuccess: "debug_analysis_success",
  debugAnalysisFailed: "debug_analysis_failed",
  startChecklistGeneration: "start_checklist_generation",
  checklistGenerationSuccess: "checklist_generation_success",
  checklistGenerationFailed: "checklist_generation_failed",
  loginClicked: "login_clicked",
  loginSuccess: "login_success"
} as const;

export type AnalyticsEventName = (typeof analyticsEvents)[keyof typeof analyticsEvents];

export type AnalyticsProperties = Record<string, unknown>;

export type AnalyticsCaptureClient = {
  capture: (event: string, properties?: AnalyticsProperties) => void;
};

export function trackAnalyticsEvent(
  client: AnalyticsCaptureClient | null | undefined,
  event: AnalyticsEventName,
  properties?: AnalyticsProperties
) {
  if (!client) {
    return;
  }

  client.capture(event, properties);
}
