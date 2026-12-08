import type { OnboardingCase } from "../domain/contracts.js";

export interface WorkflowState {
  caseId: string;
  caseData: OnboardingCase;
  status: "RUNNING" | "NEEDS_REVIEW" | "TERMINAL" | "FAILED";
  executionCounter: number;
  documentResult?: any;
  identityResult?: any;
  riskResult?: any;
  recommendation?: any;
  humanDecision?: "APPROVED" | "REJECTED" | "REQUEST_INFORMATION";
  terminationReason?: string;
  trace: Array<{ at: string; event: string; details?: unknown }>;
}
