import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";
import type { OnboardingCase } from "../domain/contracts.js";
import { syntheticCases } from "../domain/syntheticCases.js";

const prisma = new PrismaClient();

export interface StoredCase {
  id: string;
  externalRef: string;
  customerType: string;
  status: string;
  payload: OnboardingCase;
  autonomyMode: string;
  createdAt: string;
}

const cases = new Map<string, StoredCase>();
const workflows = new Map<string, any>();
const audits: any[] = [];
const reviews = new Map<string, any>();

export function seedCases() {
  syntheticCases.forEach((payload, index) => {
    const id = `case-${index + 1}`;
    cases.set(id, { id, externalRef: payload.externalRef || id, customerType: payload.customerType, status: "DRAFT", payload, autonomyMode: payload.autonomyMode, createdAt: new Date().toISOString() });
  });
}

export function listCases() {
  return [...cases.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getCase(id: string) {
  return cases.get(id);
}

export function createCase(payload: OnboardingCase) {
  const id = randomUUID();
  const stored: StoredCase = {
    id,
    externalRef: payload.externalRef || `SYN-${id.slice(0, 8)}`,
    customerType: payload.customerType,
    status: "DRAFT",
    payload,
    autonomyMode: payload.autonomyMode,
    createdAt: new Date().toISOString()
  };
  cases.set(id, stored);
  addAudit(id, "CASE_CREATED", "SYSTEM", { externalRef: stored.externalRef });
  return stored;
}

export function saveWorkflow(caseId: string, workflow: any) {
  const id = randomUUID();
  const stored = { id, caseId, status: workflow.status, state: workflow, recommendation: workflow.recommendation, startedAt: new Date().toISOString(), completedAt: workflow.status === "TERMINAL" ? new Date().toISOString() : null };
  workflows.set(id, stored);
  const caseRecord = cases.get(caseId);
  if (caseRecord) caseRecord.status = workflow.status === "TERMINAL" ? "COMPLETED" : workflow.status;
  addAudit(caseId, "WORKFLOW_UPDATED", "SUPERVISOR", { workflowId: id, status: workflow.status });
  return stored;
}

export function getWorkflow(id: string) {
  return workflows.get(id);
}

export function listWorkflows(caseId?: string) {
  return [...workflows.values()].filter((item) => !caseId || item.caseId === caseId);
}

export function addAudit(caseId: string, eventType: string, actor: string, details: unknown) {
  audits.push({ id: randomUUID(), caseId, eventType, actor, details, createdAt: new Date().toISOString() });
}

export function listAudits(caseId?: string) {
  return audits.filter((item) => !caseId || item.caseId === caseId);
}

export function createReview(workflowId: string, caseId: string) {
  const review = { id: randomUUID(), workflowId, caseId, decision: null, rationale: null, reviewer: null, requestedAt: new Date().toISOString(), decidedAt: null };
  reviews.set(review.id, review);
  addAudit(caseId, "HUMAN_REVIEW_REQUESTED", "SUPERVISOR", { workflowId });
  return review;
}

export function decideReview(id: string, decision: "APPROVED" | "REJECTED" | "REQUEST_INFORMATION", rationale: string, reviewer: string) {
  const review = reviews.get(id);
  if (!review) return null;
  Object.assign(review, { decision, rationale, reviewer, decidedAt: new Date().toISOString() });
  const workflow = workflows.get(review.workflowId);
  if (workflow) {
    workflow.status = "TERMINAL";
    workflow.completedAt = new Date().toISOString();
    workflow.state = { ...workflow.state, humanDecision: decision };
  }
  addAudit(review.caseId, "HUMAN_REVIEW_DECIDED", reviewer, { workflowId: review.workflowId, decision, rationale });
  return review;
}

export function listReviews(caseId?: string) {
  return [...reviews.values()].filter((item) => !caseId || item.caseId === caseId);
}

export async function persistCaseToDatabase(payload: OnboardingCase) {
  if (!process.env.DATABASE_URL) return null;
  try {
    return await prisma.onboardingCase.create({
      data: {
        externalRef: payload.externalRef || `SYN-${randomUUID().slice(0, 8)}`,
        customerType: payload.customerType,
        autonomyMode: payload.autonomyMode,
        payload: payload as any
      }
    });
  } catch {
    return null;
  }
}
