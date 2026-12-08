import type { OnboardingCase } from "../domain/contracts.js";
import { RiskResultSchema } from "../domain/contracts.js";
import { interpretWithGroq } from "./llm.js";

export async function runRiskAgent(caseData: OnboardingCase) {
  const severityWeights = { LOW: 10, MEDIUM: 25, HIGH: 45, CRITICAL: 70 };
  const score = Math.min(100, caseData.riskIndicators.reduce((sum, indicator) => sum + severityWeights[indicator.severity], 0));
  const riskLevel = score >= 70 ? "CRITICAL" : score >= 45 ? "HIGH" : score >= 25 ? "MEDIUM" : score > 0 ? "LOW" : "LOW";
  const riskFactors = caseData.riskIndicators.map((indicator) => `${indicator.type}: ${indicator.description}`);
  const issues = caseData.riskIndicators.map((indicator) => `Review synthetic ${indicator.type} indicator`);
  const llmSummary = await interpretWithGroq(`Explain these supplied synthetic risk indicators without inferring fraud or protected-characteristic risk: ${JSON.stringify(caseData.riskIndicators)}`);
  return RiskResultSchema.parse({
    agentName: "RISK_INDICATOR",
    status: "COMPLETED",
    riskScore: score,
    riskLevel,
    riskFactors,
    findings: caseData.riskIndicators.map((indicator, index) => ({ code: `RISK_${index + 1}`, severity: indicator.severity, message: `${indicator.type}: ${indicator.description}` })),
    issues,
    evidence: riskFactors,
    reasoningSummary: llmSummary || "Risk score is calculated only from explicit synthetic indicators.",
    requiresHumanReview: riskLevel === "HIGH" || riskLevel === "CRITICAL"
  });
}
