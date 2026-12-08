CREATE TABLE "OnboardingCase" (
  "id" TEXT NOT NULL,
  "externalRef" TEXT NOT NULL,
  "customerType" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "payload" JSONB NOT NULL,
  "autonomyMode" TEXT NOT NULL DEFAULT 'HUMAN_APPROVAL_REQUIRED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OnboardingCase_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "OnboardingCase_externalRef_key" ON "OnboardingCase"("externalRef");

CREATE TABLE "WorkflowExecution" (
  "id" TEXT NOT NULL,
  "caseId" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "state" JSONB NOT NULL,
  "recommendation" JSONB,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "WorkflowExecution_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentExecution" (
  "id" TEXT NOT NULL,
  "workflowId" TEXT NOT NULL,
  "agentName" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "attempt" INTEGER NOT NULL DEFAULT 1,
  "input" JSONB NOT NULL,
  "output" JSONB,
  "error" TEXT,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "AgentExecution_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditEvent" (
  "id" TEXT NOT NULL,
  "caseId" TEXT NOT NULL,
  "workflowId" TEXT,
  "eventType" TEXT NOT NULL,
  "actor" TEXT NOT NULL,
  "details" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HumanReview" (
  "id" TEXT NOT NULL,
  "caseId" TEXT NOT NULL,
  "workflowId" TEXT NOT NULL,
  "decision" TEXT,
  "rationale" TEXT,
  "reviewer" TEXT,
  "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "decidedAt" TIMESTAMP(3),
  CONSTRAINT "HumanReview_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "WorkflowExecution" ADD CONSTRAINT "WorkflowExecution_caseId_fkey"
FOREIGN KEY ("caseId") REFERENCES "OnboardingCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentExecution" ADD CONSTRAINT "AgentExecution_workflowId_fkey"
FOREIGN KEY ("workflowId") REFERENCES "WorkflowExecution"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_caseId_fkey"
FOREIGN KEY ("caseId") REFERENCES "OnboardingCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_workflowId_fkey"
FOREIGN KEY ("workflowId") REFERENCES "WorkflowExecution"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HumanReview" ADD CONSTRAINT "HumanReview_caseId_fkey"
FOREIGN KEY ("caseId") REFERENCES "OnboardingCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
