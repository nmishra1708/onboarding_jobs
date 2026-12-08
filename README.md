# Multi-Agent Onboarding Case Reviewer

A synthetic full-stack demonstration of a LangGraph.js multi-agent onboarding review workflow.

**This application is for synthetic demonstrations only. It does not make real banking decisions or execute account-opening actions.**

## Architecture

- React/Vite frontend with React Router and TanStack Query
- Express/TypeScript REST API
- LangGraph.js `StateGraph` with typed shared workflow state
- Specialist document, identity, and risk agents
- Supervisor and recommendation nodes
- Groq integration with a configurable model; deterministic fallback when no API key is configured
- PostgreSQL/Prisma persistence schema
- Separate workflow recommendation and human review decisions

## Synthetic agents

1. **Supervisor** validates the case and controls terminal/review routing.
2. **Document Completeness** compares synthetic document metadata to configurable required categories.
3. **Identity Consistency** performs deterministic normalised field comparisons.
4. **Risk Indicator** calculates score and level exclusively from supplied synthetic indicators.
5. **Recommendation** consolidates validated outputs and applies deterministic policy conditions.

## Run locally

Prerequisites: Node.js 20+, npm, Docker.

```powershell
npm.cmd install
docker compose up -d
copy apps\backend\.env.example apps\backend\.env
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run dev
```

Start the frontend in another terminal:

```powershell
npm.cmd run dev:frontend
```

Open `http://localhost:5173`. The API runs at `http://localhost:4000`.

Set `GROQ_API_KEY` to enable contextual LLM interpretation. Set `GROQ_MODEL` to override the default `llama-3.3-70b-versatile`. Without a key, deterministic assessments and fallback summaries remain available.

## Database

PostgreSQL is configured with Docker Compose on port 5432. The Prisma schema and initial migration provide case, workflow, agent execution, audit, and human-review models.

## Human review

The recommendation is AI-generated advisory output. Human decisions are stored independently as approved, rejected, or request-information. Human approval is enforced when configured or when the case is not a low-risk clean approval.

## Testing

```powershell
npm.cmd test
npm.cmd run build
```

## API summary

- `GET /api/health`
- `GET /api/cases`
- `POST /api/cases`
- `POST /api/cases/:id/workflows`
- `GET /api/workflows`
- `GET /api/audits`
- `GET /api/reviews`
- `POST /api/reviews/:id/decision`
