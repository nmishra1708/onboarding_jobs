import type { OnboardingCase } from "../domain/contracts.js";
import { IdentityResultSchema } from "../domain/contracts.js";
import { interpretWithGroq } from "./llm.js";

const normalise = (value?: string) => value?.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || "";

export async function runIdentityAgent(caseData: OnboardingCase) {
  const matchedFields: string[] = [];
  const mismatchedFields: string[] = [];
  const missingFields: string[] = [];
  const comparisons = [
    ["fullName", caseData.customerProfile.name, caseData.identityDetails.fullName],
    ["dateOfBirth", caseData.customerProfile.dateOfBirth, caseData.identityDetails.dateOfBirth]
  ] as const;
  for (const [field, profileValue, identityValue] of comparisons) {
    if (!profileValue || !identityValue) missingFields.push(field);
    else if (normalise(profileValue) === normalise(identityValue)) matchedFields.push(field);
    else mismatchedFields.push(field);
  }
  if (!caseData.addressDetails.street || !caseData.addressDetails.city || !caseData.addressDetails.country) {
    missingFields.push("address");
  }
  const score = Math.max(0, 100 - mismatchedFields.length * 30 - missingFields.length * 20);
  const llmSummary = await interpretWithGroq(`Interpret only these identity comparison results for a synthetic case: ${JSON.stringify({ matchedFields, mismatchedFields, missingFields })}`);
  const issues = [
    ...mismatchedFields.map((field) => `Material identity mismatch: ${field}`),
    ...missingFields.map((field) => `Missing identity field: ${field}`)
  ];
  return IdentityResultSchema.parse({
    agentName: "IDENTITY_CONSISTENCY",
    status: "COMPLETED",
    consistencyScore: score,
    matchedFields,
    mismatchedFields,
    missingFields,
    findings: issues.map((issue, index) => ({ code: `ID_${index + 1}`, severity: mismatchedFields.length ? "HIGH" : "MEDIUM", message: issue })),
    issues,
    evidence: [...matchedFields.map((field) => `${field}: exact normalised match`), ...mismatchedFields.map((field) => `${field}: values differ`)],
    reasoningSummary: llmSummary || "Identity assessment is based on deterministic normalised field comparisons.",
    requiresHumanReview: mismatchedFields.length > 0 || missingFields.length > 0
  });
}
