export type LeadCaptureInput = {
  name: string;
  contact: string;
  problem: string;
  source?: string;
};

export type LeadCaptureOutput = {
  accepted: true;
  message: string;
};
