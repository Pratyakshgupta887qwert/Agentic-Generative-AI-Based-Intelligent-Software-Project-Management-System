# Milestone 7 verification

Implemented real Gemini/OpenAI/Anthropic provider adapters, Pydantic structured requirements/stories/tasks, TypeScript AI review screens, explicit selected approval into PostgreSQL, rejection, safe errors, service authentication, timeouts, rate limits and token metadata. The existing AI schema migration was preserved.

## Files

AI code is in `ai-service/app/{api,core,services,schemas,prompts}`. Main API contracts/entities/persistence/approval are in `backend/src/{Application/Ai,Domain/Ai,Infrastructure/Ai,Infrastructure/Persistence,Api/Controllers/AiController.cs}`. TypeScript frontend code is in `frontend/src/{pages/ai,components/ai,services/ai-api.ts,types/ai.ts}` with shared component declarations and `frontend/tsconfig.json`. Tests are in `ai-service/tests`, `backend/tests/Api.Tests/AiEndpointTests.cs`, `AiGatewayTests.cs` and `frontend/tests/ai-workspace.spec.js`. README, environment examples, package locks, verification scripts and [architecture](../architecture/ai-generation.md)/[API documentation](../api/ai-endpoints.md) were updated.

## Run

From the repository root, run `scripts/Setup.ps1`, configure private environment values, then `scripts/Update-Database.ps1`. Start these in separate PowerShell terminals:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-Backend.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-Frontend.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-AiService.ps1
```

Frontend: http://localhost:5173. Backend Swagger: http://localhost:5080/swagger/index.html. AI service: http://localhost:8000/docs.

Required configuration: `VITE_API_BASE_URL`, `ConnectionStrings__DefaultConnection`, `Jwt__Secret`, `AiService__BaseUrl`, matching `AiService__ApiKey`/`AI_SERVICE_API_KEY`, `LLM_PROVIDER` and its cloud credential (`GEMINI_API_KEY` or `LLM_API_KEY`). `LLM_MODEL` and timeout/retry/output limits are optional. Setup generates missing matching internal keys; `scripts/Configure-AiAuthentication.ps1` handles existing installations without displaying secrets. See [all environment variables](environment-variables.md).

## Results on 23 November 2026

| Check | Result |
| --- | --- |
| Frontend production build | Passed |
| Frontend strict TypeScript, lint and formatting | Passed |
| Backend Release build | Passed, zero warnings/errors |
| EF migration command | Passed; database already current |
| Python deterministic suite | 39 passed, one opt-in live test skipped |
| Python dependency consistency | Passed |
| Opt-in real Gemini requirements generation | Passed; real input/output token usage recorded |
| Gateway and PostgreSQL AI approval tests | 13 passed |
| Desktop/mobile real AI browser workflows | 4 passed, exit code 0; test-server teardown needed cleanup |
| Existing authentication, workspace and Agile API regressions | 20 passed |

Tests cover malformed output/envelopes, missing credentials, provider failures, retry limits, deadlines including stalled response bodies, invalid input, authentication, dependency validation, stale/expired drafts, edited approval, no insertion before confirmation, rejection, source-story changes and duplicate prevention. Browser tests use real accounts, the main API, PostgreSQL and six real LLM generations across desktop/mobile; approved data survived reload. Screenshots in ignored `frontend/artifacts/milestone-7` were visually inspected and overflow checks passed. The remaining 20 API regressions completed successfully before Milestone 8 database work.

## Manual verification

1. Sign in, create/select a writable project and open `/app/ai/requirements`.
2. Describe a product, generate its eleven sections, edit the overview and confirm saving. Check the approved requirement version.
3. Follow the story-generator link, generate stories, edit/select items and review the confirmation. Verify no backlog items exist before confirmation, then verify saved criteria and unassigned stories.
4. Choose a saved story in task breakdown, generate/edit/select tasks and confirm saving. Check task hours, suggested roles/skills and reload persistence.
5. Reject another draft and verify no project work was created. Check invalid short input and read-only access restrictions.

## Limits and status

The Milestone 7 core workflow is complete and tested. Generation needs provider quota/billing; cloud output remains untrusted suggestions. Manual/source input is limited to 16000 characters and a response to 12 stories/tasks. Dependencies are stored as readable prerequisites in descriptions. Original prompts are not persisted; pending drafts expire after 48 hours and history access purges their content. Production needs scheduled retention cleanup and shared FastAPI concurrency coordination when using multiple workers. Earlier frontend screens remain JavaScript; the AI slice is TypeScript. OpenAI/Anthropic were tested through controlled transport contracts, while Gemini was exercised live. The installed EF CLI emits an older-tool-version warning but migration succeeds.
