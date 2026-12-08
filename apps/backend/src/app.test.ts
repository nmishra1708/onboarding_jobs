import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./app.js";
import { createOnboardingWorkflow } from "./workflow/graph.js";

describe("API", () => {
  it("returns synthetic health", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.syntheticOnly).toBe(true);
  });

  it("lists seeded cases", async () => {
    const response = await request(app).get("/api/cases");
    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThanOrEqual(3);
  });
});

describe("workflow", () => {
  it("runs specialist agents and creates an explainable recommendation", async () => {
    const caseData = {
      customerType: "INDIVIDUAL" as const,
      autonomyMode: "HUMAN_APPROVAL_REQUIRED" as const,
      customerProfile: { name: "John Smith", dateOfBirth: "1985-04-12" },
      identityDetails: { fullName: "John Smith", dateOfBirth: "1985-04-12" },
      addressDetails: { street: "10 Sample Street", city: "Sample City", country: "GB" },
      employmentDetails: {},
      companyDetails: {},
      supportingDocuments: [],
      riskIndicators: []
    };
    const state = await createOnboardingWorkflow().invoke({
      caseId: "test-case",
      caseData,
      status: "RUNNING",
      executionCounter: 0,
      trace: []
    });
    expect(state.documentResult.status).toBe("COMPLETED");
    expect(state.identityResult.status).toBe("COMPLETED");
    expect(state.riskResult.status).toBe("COMPLETED");
    expect(state.recommendation.recommendation).toBe("REFER_FOR_MANUAL_REVIEW");
  });
});
