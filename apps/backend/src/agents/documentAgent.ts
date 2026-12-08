import type { OnboardingCase } from "../domain/contracts.js";
import { DocumentResultSchema } from "../domain/contracts.js";
import { interpretWithGroq } from "./llm.js";

export async function runDocumentAgent(caseData: OnboardingCase) {
  const required = caseData.customerType === "INDIVIDUAL"
    ? ["IDENTITY_PROOF", "ADDRESS_PROOF", "EMPLOYMENT_PROOF"]
    : ["BUSINESS_REGISTRATION", "DIRECTOR_IDENTITY", "OWNERSHIP_DECLARATION", "TAX_REGISTRATION"];
  const submitted = caseData.supportingDocuments;
  const categories = new Set(submitted.map((document) => document.category));
  const missing = required.filter((category) => !categories.has(category));
  const expired = submitted.filter((document) => {
    if (!document.expiryDate) return false;
    return new Date(document.expiryDate).getTime() < Date.now();
  }).map((document) => document.category);
  const duplicate = [...new Set(submitted.map((document) => document.category).filter((category, index, all) => all.indexOf(category) !== index))];
  const unreadable = submitted.filter((document) => document.status === "UNREADABLE").map((document) => document.category);
  const score = required.length === 0 ? 100 : Math.round(((required.length - missing.length) / required.length) * 100);
  const issues = [
    ...missing.map((category) => `Missing required document: ${category}`),
    ...expired.map((category) => `Expired document: ${category}`),
    ...duplicate.map((category) => `Duplicate document category: ${category}`),
    ...unreadable.map((category) => `Unreadable document: ${category}`)
  ];
  const evidence = submitted.map((document) => `${document.category}: ${document.status}`);
  const llmSummary = await interpretWithGroq(`Explain this synthetic document completeness assessment: ${JSON.stringify({ required, missing, expired, duplicate, unreadable })}`);
  return DocumentResultSchema.parse({
    agentName: "DOCUMENT_COMPLETENESS",
    status: "COMPLETED",
    completenessScore: Math.max(0, score - expired.length * 10 - unreadable.length * 10),
    requiredDocumentsCount: required.length,
    submittedDocumentsCount: submitted.length,
    missingDocuments: missing,
    expiredDocuments: expired,
    duplicateDocuments: duplicate,
    findings: issues.map((issue, index) => ({ code: `DOC_${index + 1}`, severity: "MEDIUM", message: issue })),
    issues,
    evidence,
    reasoningSummary: llmSummary || "Document assessment uses supplied synthetic document metadata only.",
    requiresHumanReview: issues.length > 0
  });
}
