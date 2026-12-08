import { z } from "zod";

export const AutonomyMode = z.enum(["HUMAN_APPROVAL_REQUIRED", "HUMAN_REVIEW_ON_EXCEPTION"]);
export const CustomerType = z.enum(["INDIVIDUAL", "CORPORATE"]);
export const AgentStatus = z.enum(["PENDING", "RUNNING", "COMPLETED", "FAILED", "RETRYING"]);

export const DocumentSchema = z.object({
  id: z.string(),
  category: z.string(),
  name: z.string(),
  status: z.enum(["VALID", "INVALID", "MISSING", "UNREADABLE", "EXPIRED"]),
  expiryDate: z.string().nullable().optional()
});

export const CaseSchema = z.object({
  externalRef: z.string().optional(),
  customerType: CustomerType,
  autonomyMode: AutonomyMode.default("HUMAN_APPROVAL_REQUIRED"),
  customerProfile: z.object({
    name: z.string().optional(),
    dateOfBirth: z.string().optional(),
    customerId: z.string().optional()
  }),
  identityDetails: z.object({
    fullName: z.string().optional(),
    dateOfBirth: z.string().optional(),
    identityNumber: z.string().optional()
  }),
  addressDetails: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional()
  }),
  employmentDetails: z.record(z.unknown()).optional().default({}),
  companyDetails: z.record(z.unknown()).optional().default({}),
  supportingDocuments: z.array(DocumentSchema).default([]),
  riskIndicators: z.array(z.object({
    type: z.string(),
    severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
    description: z.string()
  })).default([])
});

export type OnboardingCase = z.infer<typeof CaseSchema>;

export const FindingSchema = z.object({
  code: z.string(),
  severity: z.enum(["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  message: z.string()
});

export const DocumentResultSchema = z.object({
  agentName: z.literal("DOCUMENT_COMPLETENESS"),
  status: AgentStatus,
  completenessScore: z.number().min(0).max(100),
  requiredDocumentsCount: z.number(),
  submittedDocumentsCount: z.number(),
  missingDocuments: z.array(z.string()),
  expiredDocuments: z.array(z.string()),
  duplicateDocuments: z.array(z.string()),
  findings: z.array(FindingSchema),
  issues: z.array(z.string()),
  evidence: z.array(z.string()),
  reasoningSummary: z.string(),
  requiresHumanReview: z.boolean()
});

export const IdentityResultSchema = z.object({
  agentName: z.literal("IDENTITY_CONSISTENCY"),
  status: AgentStatus,
  consistencyScore: z.number().min(0).max(100),
  matchedFields: z.array(z.string()),
  mismatchedFields: z.array(z.string()),
  missingFields: z.array(z.string()),
  findings: z.array(FindingSchema),
  issues: z.array(z.string()),
  evidence: z.array(z.string()),
  reasoningSummary: z.string(),
  requiresHumanReview: z.boolean()
});

export const RiskResultSchema = z.object({
  agentName: z.literal("RISK_INDICATOR"),
  status: AgentStatus,
  riskScore: z.number().min(0).max(100),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "UNKNOWN"]),
  riskFactors: z.array(z.string()),
  findings: z.array(FindingSchema),
  issues: z.array(z.string()),
  evidence: z.array(z.string()),
  reasoningSummary: z.string(),
  requiresHumanReview: z.boolean()
});

export const RecommendationSchema = z.object({
  agentName: z.literal("RECOMMENDATION"),
  status: AgentStatus,
  recommendation: z.enum(["APPROVE", "REJECT", "REFER_FOR_MANUAL_REVIEW"]),
  confidence: z.number().min(0).max(1),
  overallRiskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "UNKNOWN"]),
  summary: z.string(),
  supportingEvidence: z.array(z.string()),
  keyFindings: z.array(z.string()),
  unresolvedIssues: z.array(z.string()),
  requiredActions: z.array(z.string()),
  requiresHumanApproval: z.boolean()
});
