import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import type { WorkflowState } from "./types.js";
import { runDocumentAgent } from "../agents/documentAgent.js";
import { runIdentityAgent } from "../agents/identityAgent.js";
import { runRiskAgent } from "../agents/riskAgent.js";
import { runRecommendationAgent } from "../agents/recommendationAgent.js";

const State = Annotation.Root({
  caseId: Annotation<string>(),
  caseData: Annotation<WorkflowState["caseData"]>(),
  status: Annotation<WorkflowState["status"]>(),
  executionCounter: Annotation<number>({
    reducer: (left, right) => left + right,
    default: () => 0
  }),
  documentResult: Annotation<any>({
    reducer: (_left, right) => right,
    default: () => undefined
  }),
  identityResult: Annotation<any>({
    reducer: (_left, right) => right,
    default: () => undefined
  }),
  riskResult: Annotation<any>({
    reducer: (_left, right) => right,
    default: () => undefined
  }),
  recommendation: Annotation<any>({
    reducer: (_left, right) => right,
    default: () => undefined
  }),
  humanDecision: Annotation<WorkflowState["humanDecision"]>({
    reducer: (_left, right) => right,
    default: () => undefined
  }),
  terminationReason: Annotation<string>({
    reducer: (_left, right) => right,
    default: () => ""
  }),
  trace: Annotation<WorkflowState["trace"]>({
    reducer: (left, right) => [...left, ...right],
    default: () => []
  })
});

export function createOnboardingWorkflow() {
  const graph = new StateGraph(State)
    .addNode("supervisor", async (state) => {
      const trace = [{ at: new Date().toISOString(), event: "SUPERVISOR_VALIDATION", details: { caseId: state.caseId } }];
      if (!state.caseData.customerProfile.name && state.caseData.customerType === "INDIVIDUAL") {
        return { status: "FAILED" as const, terminationReason: "Invalid case: customer name is required", executionCounter: 1, trace };
      }
      return { status: "RUNNING" as const, executionCounter: 1, trace };
    })
    .addNode("document", async (state) => ({
      documentResult: await runDocumentAgent(state.caseData),
      executionCounter: 1,
      trace: [{ at: new Date().toISOString(), event: "DOCUMENT_AGENT_COMPLETED" }]
    }))
    .addNode("identity", async (state) => ({
      identityResult: await runIdentityAgent(state.caseData),
      executionCounter: 1,
      trace: [{ at: new Date().toISOString(), event: "IDENTITY_AGENT_COMPLETED" }]
    }))
    .addNode("risk", async (state) => ({
      riskResult: await runRiskAgent(state.caseData),
      executionCounter: 1,
      trace: [{ at: new Date().toISOString(), event: "RISK_AGENT_COMPLETED" }]
    }))
    .addNode("recommend", async (state) => {
      const recommendation = await runRecommendationAgent(state.caseData, state.documentResult, state.identityResult, state.riskResult);
      const requiresHuman = recommendation.requiresHumanApproval;
      return {
        recommendation,
        status: requiresHuman ? "NEEDS_REVIEW" as const : "TERMINAL" as const,
        terminationReason: requiresHuman ? "Human approval or exception review required" : "Policy-governed workflow completed",
        executionCounter: 1,
        trace: [{ at: new Date().toISOString(), event: "RECOMMENDATION_GENERATED", details: { recommendation: recommendation.recommendation } }]
      };
    })
    .addEdge(START, "supervisor")
    .addEdge("supervisor", "document")
    .addEdge("supervisor", "identity")
    .addEdge("supervisor", "risk")
    .addEdge("document", "recommend")
    .addEdge("identity", "recommend")
    .addEdge("risk", "recommend")
    .addEdge("recommend", END);

  return graph.compile();
}
