# System overview

Product: AI Product & Agile Development Manager (`ai-product-agile-manager`). Academic title: Agentic Generative AI-Based Intelligent Software Project Management System.

```text
React frontend --> ASP.NET Core Web API --> PostgreSQL (Neon preferred)
                                  |
                                  +--> Python FastAPI AI service
                                          |
                                          +--> LLM, embeddings, RAG and
                                               LangGraph (later milestones)
```

ASP.NET Core is the primary backend. It will own authentication, authorization, project/team rules, Agile workflows, transactions, persistence and approval of AI suggestions. Python is limited to AI workloads. Browser clients do not receive database credentials or LLM keys and do not call FastAPI directly.

## Milestone 1 implementation

- `frontend`: React, JavaScript, Vite, Tailwind v4, shadcn/ui primitives, React Router and TanStack Query. Components use `.jsx`; helpers and Vite configuration use `.js`. A responsive setup page displays live API status and checks FastAPI through ASP.NET Core. Zod validates environment and health responses. React Hook Form and Recharts are installed for later milestones.
- `backend/src/Api`: HTTP endpoints, Problem Details error handling, CORS, development-only OpenAPI and Swagger.
- `backend/src/Application`: Health DTOs and AI health client interface.
- `backend/src/Domain`: Reserved for domain models; no entities yet.
- `backend/src/Infrastructure`: EF Core/Npgsql context, PostgreSQL readiness check and typed FastAPI HTTP client. The context is registered when a real connection string is provided.
- `ai-service`: FastAPI health route and Pydantic settings from environment configuration. Documentation is disabled in production.

The four existing backend projects are preserved because their dependency boundaries are already established. No extra projects, generic repository abstractions or business features are added.

## Milestone 2 frontend

The public website and application shell now share a JavaScript design system, light/dark/system themes, responsive navigation, reusable forms/feedback and a component gallery. Application pages are unguarded interface previews; account and project workflows are deferred. New pages use local state and do not call backend APIs. Milestone 1 diagnostics remain at the development-only `/development/status` route. See [frontend foundation](frontend-foundation.md) and [Milestone 2 verification](../development/milestone-2-verification.md).

## Decisions

Reuse the installed .NET 10 SDK, Node 22 and Python 3.10. Preserve dependency lock files. Docker, local PostgreSQL, LangChain/LangGraph, model downloads and LLM calls are unnecessary for basic setup. Neon can supply PostgreSQL without a local server.

API liveness is independent of database readiness so development can start without credentials. Readiness verifies an actual connection and does not fabricate results. Future schema changes must use EF Core migrations; none are needed for the empty context in this milestone.

CORS permits exact configured frontend origins. Local servers use loopback HTTP; production hosting and authentication require later work. Server secrets live outside Git.

## Future AI review boundary

Generated requirements, user stories, acceptance criteria, tasks, sprint plans and retrospectives must remain editable suggestions or drafts. Users must be able to review, edit, approve or reject them. AI must not silently mutate important project state.
