# AI Product & Agile Development Manager

The application includes authentication, workspace/team/project management, the core Agile module and real cloud AI requirement, story and task generation. See [Milestone 7 verification and runbook](docs/development/milestone-7-verification.md), [AI architecture](docs/architecture/ai-generation.md), [AI API](docs/api/ai-endpoints.md) and [authentication security](docs/architecture/authentication.md).

Academic title: **Agentic Generative AI-Based Intelligent Software Project Management System**.

Application/repository name: `ai-product-agile-manager`. The existing checkout and GitHub remote retain their academic name and Git history. Nothing has been pushed or renamed remotely.

This monorepo contains authentication, workspaces, teams, projects, epics, stories, tasks, backlog refinement, sprint planning, Kanban, an AI workspace, a RAG project knowledge assistant and specialized LangGraph project agents. Authenticated features use ASP.NET Core APIs and PostgreSQL. The Agile module works without the Python service or LLM credentials. AI outputs are editable drafts. Agent recommendations require approval followed by a separately confirmed application before changing project work.

Milestone 9 includes Requirements, Sprint Planning, Risk Analysis and Sprint Retrospective agents. See [agent architecture, configuration and verification](docs/development/milestone-9.md). An isolated preview uses ports 5174/5083/8001 so an existing local application can remain running during verification.

## Structure

```text
frontend/                  React + Vite; TypeScript AI modules, existing JavaScript screens
backend/
  src/Api/                 HTTP endpoints, OpenAPI, CORS
  src/Application/         Service contracts and response DTOs
  src/Domain/              Users, workspaces, projects and Agile entities
  src/Infrastructure/      EF Core, PostgreSQL and AI-service connectivity
  tests/Api.Tests/         API integration tests
ai-service/
  app/api/                 FastAPI health and authenticated generation endpoints
  app/core/                Pydantic environment configuration
  app/services/            Cloud provider abstraction and structured generation
  app/schemas/             Pydantic request/output contracts
  app/prompts/             Versioned generation prompts
  tests/                   Service, provider, validation and opt-in live tests
docs/
  architecture/            Service boundaries
  api/                     Health endpoint contracts
  database/                Neon and pgvector preparation
  development/             Setup, environment and verification
scripts/                   PowerShell setup, startup and verification
.env.example               Configuration reference
```

## Run on Windows

Prerequisites: Git, Node.js 22.12+, .NET 10 SDK and Python 3.10+. Local PostgreSQL and Docker are optional when using Neon. See [local setup](docs/development/local-setup.md) for tool versions, installation commands and manual setup.

From the repository root, install locked dependencies and copy only missing environment files:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Setup.ps1
```

Run each command in a separate VS Code PowerShell terminal:

```powershell
# Terminal 1: main API
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Backend.ps1
# Terminal 2: React website
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Frontend.ps1
# Terminal 3: required for AI generation; Agile works without it
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-AiService.ps1
```

| Application | URL |
| --- | --- |
| Public website | http://localhost:5173 |
| Authenticated application | http://localhost:5173/app |
| Component gallery | http://localhost:5173/app/design-system |
| Development diagnostics (Vite dev only) | http://localhost:5173/development/status |
| Backend health | http://localhost:5080/api/health |
| Swagger UI | http://localhost:5080/swagger/index.html |
| Backend OpenAPI | http://localhost:5080/openapi/v1.json |
| FastAPI health | http://localhost:8000/health |
| FastAPI documentation | http://localhost:8000/docs |

Use `npm.cmd` in PowerShell to avoid the blocked `npm.ps1` wrapper. The script commands apply execution-policy bypass only to the child PowerShell process. Stop development servers with `Ctrl+C`.

## Environment and database

Each service has an `.env.example`. Local `.env` files are ignored by Git. Vite variables are public browser configuration; server secrets must never use the `VITE_` prefix.

See [environment variables](docs/development/environment-variables.md), [Neon setup](docs/database/neon-setup.md) and [authentication security](docs/architecture/authentication.md). Authentication requires PostgreSQL and a random `Jwt__Secret` of at least 32 bytes. AI generation requires cloud API credentials and matching private service keys. Other application features work with LLM credentials blank. API liveness succeeds without a database; readiness requires database connectivity.

Apply all migrations before starting the application:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Update-Database.ps1
```

Use `http://localhost:5173` consistently with the API on `localhost`. SameSite cookies prevent authentication when the frontend is opened on `127.0.0.1` and the API on `localhost`. Production requires HTTPS and frontend/API deployment under the same site.

If outbound PostgreSQL port 5432 is blocked, set `Database__UseNeonHttpsTunnel=true` in `backend/.env`. The development scripts use an encrypted Neon HTTPS transport automatically. This option is enabled in this workstation's ignored local configuration.

Registration, login, forgot/reset password, profile editing and password security pages are implemented. Browser tokens use HttpOnly cookies with CSRF protection, rotation, expiration and immediate session revocation. SMTP delivers recovery email only when configured. For local recovery testing, set `Auth__EnableResetPreview=true` and follow [the development reset workflow](docs/architecture/authentication.md#password-recovery).

## Agile workflow

Create a workspace and project, then use the project's Overview, Backlog, Sprints, Board and Reports navigation. Add epics/stories, acceptance criteria and tasks. Refine estimates, create a draft sprint and select work on its planning page. Review and confirm the plan; capacity overrides and active scope changes require explicit approval. Start the sprint and move task cards with desktop drag-and-drop or accessible move menus. Complete criteria/tasks before marking a story Done. Sprint completion confirms returning unfinished work to the backlog.

Routes: `/app/projects/:projectId/backlog`, `/sprints`, `/sprints/:sprintId/planning`, `/board` and `/reports` under the same project prefix. Changes persist in PostgreSQL and backend permissions apply to every operation. Viewers and archived projects are read only.

Focused checks from the repository root:

```powershell
dotnet build .\backend\AiProductAgileManager.sln --no-restore --configuration Release
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Test-Authentication.ps1 -Configuration Release -NoBuild -Filter FullyQualifiedName~AgileEndpointTests
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e -- agile.spec.js --project=desktop --project=mobile --workers=1
```

Database integration tests create and remove their own schemas. Browser tests use unique real test accounts and `E2E` workspace/project names in the configured database; use a dedicated development/test database for those tests. The browser runner uses ports 4174 and 5081 and requires migrated PostgreSQL plus a built Release backend. Run database and browser suites sequentially against a slow remote database.

## AI workspace

Open `/app/ai/requirements` and select a project. Describe an idea, generate its eleven requirement sections, edit the draft and confirm approval. Use the approved requirement version at `/app/ai/story-generator`, select stories and confirm saving them to the backlog. At `/app/ai/task-breakdown`, choose a saved story, review task roles/hours/skills/dependencies and approve selected tasks. Items remain unassigned unless you choose a real project member in the confirmation dialog. Rejecting a draft creates no project work.

Supported cloud providers are Gemini, OpenAI and Anthropic. Set `LLM_PROVIDER`, its API key and optionally `LLM_MODEL` in `ai-service/.env`. `Setup.ps1` configures matching internal keys automatically; existing installations can run `scripts/Configure-AiAuthentication.ps1`. See the [Milestone 7 runbook](docs/development/milestone-7-verification.md) for commands, limits and manual verification.

## Verify

Stop the running backend with `Ctrl+C` before building or running `Verify.ps1`; Windows locks loaded DLLs. Restart it before live health checks.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Verify.ps1
# With all three services running:
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Test-Health.ps1
```

See [Milestone 1 verification](docs/development/milestone-1-verification.md) for results, limitations and manual checks.

## Frontend design system

The public site and responsive application shell share semantic light/dark tokens, accessible Radix primitives styled in the shadcn/ui convention, and reusable forms and feedback. `/app` requires real authentication; role checks are enforced by the API and route guards. Project/workspace creation persists through the main API. The contact form previews input locally and does not send messages.

```powershell
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run typecheck
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e
```

Browser tests use the existing Chrome installation, a production frontend preview on port 4174, and a real test API on port 5081. PostgreSQL must be migrated; no authentication mocks are used. The runner starts and stops both servers and generates test accounts. If using Edge, set `$env:E2E_BROWSER_CHANNEL = 'msedge'`. See [Milestone 6 verification](docs/development/milestone-6-verification.md) for results and manual checks.

Run PostgreSQL API integration tests:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Test-Authentication.ps1
```

The existing frontend foundation uses JavaScript; Milestone 7 AI pages, editors, validation, API client and contracts use TypeScript with strict compilation. Shared JavaScript components have declaration files for this integration. Frontend foundations include Tailwind v4, shadcn/ui configuration and reusable Button/Card components, React Router, TanStack Query, React Hook Form, Zod, Recharts and Lucide. ASP.NET Core owns application business logic and PostgreSQL access, with practical Api/Application/Domain/Infrastructure layers. FastAPI owns LLM communication, prompts and output validation. No local AI model download is needed.

Additional documentation: [system overview](docs/architecture/system-overview.md), [health contracts](docs/api/health-endpoints.md).
