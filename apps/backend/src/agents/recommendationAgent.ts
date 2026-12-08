import { RecommendationSchema, type OnboardingCase } from "../domain/contracts.js";
import { interpretWithGroq } from "./llm.js";

export async function runRecommendationAgent(caseData: OnboardingCase, documentResult: any, identityResult: any, riskResult: any) {
  if (!documentResult || !identityResult || !riskResult) {
    return RecommendationSchema.parse({
      agentName: "RECOMMENDATION",
      status: "COMPLETED",
      recommendation: "REFER_FOR_MANUAL_REVIEW",
      confidence: 0.5,
      overallRiskLevel: "UNKNOWN",
      summary: "Required specialist evidence is unavailable.",
      supportingEvidence: [],
      keyFindings: ["One or more specialist assessments failed or were incomplete."],
      unresolvedIssues: ["Missing specialist result"],
      requiredActions: ["Resolve specialist execution failures and rerun the review."],
      requiresHumanApproval: true
    });
  }
  const unresolved = [
    ...documentResult.missingDocuments.map((item: string) => `Missing document: ${item}`),
    ...documentResult.expiredDocuments.map((item: string) => `Expired document: ${item}`),
    ...identityResult.mismatchedFields.map((item: string) => `Identity mismatch: ${item}`),
    ...identityResult.missingFields.map((item: string) => `Missing identity field: ${item}`),
    ...riskResult.issues
  ];
  let recommendation: "APPROVE" | "REJECT" | "REFER_FOR_MANUAL_REVIEW";
  if (riskResult.riskLevel === "CRITICAL") {
    recommendation = "REFER_FOR_MANUAL_REVIEW";
  } else if (unresolved.length === 0 && riskResult.riskLevel === "LOW") {
    recommendation = "APPROVE";
  } else {
    recommendation = "REFER_FOR_MANUAL_REVIEW";
  }
  if (documentResult.status !== "COMPLETED" || identityResult.status !== "COMPLETED" || riskResult.status !== "COMPLETED") {
    recommendation = "REFER_FOR_MANUAL_REVIEW";
  }
  const requiresHumanApproval = caseData.autonomyMode === "HUMAN_APPROVAL_REQUIRED"
    || recommendation !== "APPROVE"
    || riskResult.riskLevel !== "LOW";
  const llmSummary = await interpretWithGroq(`Consolidate these validated specialist results and explain without adding facts: ${JSON.stringify({ documentResult, identityResult, riskResult })}`);
  return RecommendationSchema.parse({
    agentName: "RECOMMENDATION",
    status: "COMPLETED",
    recommendation,
    confidence: unresolved.length === 0 ? 0.9 : 0.75,
    overallRiskLevel: riskResult.riskLevel,
    summary: llmSummary || `Policy determination: ${recommendation}.`,
    supportingEvidence: [
      ...documentResult.evidence,
      ...identityResult.evidence,
      ...riskResult.evidence
    ],
    keyFindings: unresolved.length === 0 ? ["No unresolved material findings"] : unresolved,
    unresolvedIssues: unresolved,
    requiredActions: unresolved.length === 0 ? ["No additional synthetic evidence required"] : ["Resolve the listed findings and rerun review"],
    requiresHumanApproval
  });
}
