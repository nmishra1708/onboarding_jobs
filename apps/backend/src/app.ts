import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import pino from "pino";
import { z, ZodError } from "zod";
import { CaseSchema } from "./domain/contracts.js";
import { createOnboardingWorkflow } from "./workflow/graph.js";
import { seedCases, listCases, getCase, createCase, saveWorkflow, getWorkflow, listWorkflows, listAudits, createReview, listReviews, decideReview, persistCaseToDatabase } from "./persistence/store.js";

seedCases();
export const logger = pino({ level: process.env.LOG_LEVEL || "info" });
export const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", syntheticOnly: true }));

app.get("/api/cases", (_req, res) => res.json(listCases()));
app.get("/api/cases/:id", (req, res) => {
  const found = getCase(req.params.id);
  if (!found) return res.status(404).json({ error: "Case not found" });
  res.json(found);
});
app.post("/api/cases", async (req, res) => {
  const payload = CaseSchema.parse(req.body);
  const stored = createCase(payload);
  await persistCaseToDatabase(payload);
  res.status(201).json(stored);
});
app.post("/api/cases/:id/workflows", async (req, res, next) => {
  try {
    const found = getCase(req.params.id);
    if (!found) return res.status(404).json({ error: "Case not found" });
    const graph = createOnboardingWorkflow();
    const initial = {
      caseId: found.id,
      caseData: found.payload,
      status: "RUNNING" as const,
      executionCounter: 0,
      trace: []
    };
    const state = await graph.invoke(initial);
    const workflow = saveWorkflow(found.id, state);
    if (state.status === "NEEDS_REVIEW") createReview(workflow.id, found.id);
    res.status(201).json(workflow);
  } catch (error) {
    next(error);
  }
});
app.get("/api/workflows", (req, res) => res.json(listWorkflows(req.query.caseId as string | undefined)));
app.get("/api/workflows/:id", (req, res) => {
  const found = getWorkflow(req.params.id);
  if (!found) return res.status(404).json({ error: "Workflow not found" });
  res.json(found);
});
app.get("/api/audits", (req, res) => res.json(listAudits(req.query.caseId as string | undefined)));
app.get("/api/reviews", (req, res) => res.json(listReviews(req.query.caseId as string | undefined)));
app.post("/api/reviews/:id/decision", (req, res) => {
  const schema = z.object({ decision: z.enum(["APPROVED", "REJECTED", "REQUEST_INFORMATION"]), rationale: z.string().min(3), reviewer: z.string().min(2) });
  const body = schema.parse(req.body);
  const review = decideReview(req.params.id, body.decision, body.rationale, body.reviewer);
  if (!review) return res.status(404).json({ error: "Review not found" });
  res.json(review);
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({ error: "Validation failed", details: error.flatten() });
  }
  logger.error({ err: error }, "Request failed");
  return res.status(500).json({ error: "Internal server error" });
});
