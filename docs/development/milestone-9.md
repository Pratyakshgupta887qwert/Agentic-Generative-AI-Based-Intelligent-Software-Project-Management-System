# Milestone 9: specialized project agents

The Requirements, Sprint Planning, Risk Analysis and Sprint Retrospective agents produce structured recommendations. Each has a separate Python class, prompt, preparation function and output schema under `ai-service/app/agents/`. LangGraph executes four finite steps: prepare, recommend, validate and finish. The Python service has no database credentials in its agent tools and exposes no mutation tools.

ASP.NET Core builds authorized project snapshots, calculates metrics, records executions and controls changes. A recommendation moves from Running to Pending, then Approved or Rejected. Approval persists edited, validated output. A separate, explicitly confirmed application creates selected work or updates a draft sprint. Repeated requests and applications are idempotent. Project changes invalidate old snapshots; expired or rejected recommendations cannot be applied.

## Application behavior

- Requirements: identifies gaps, ambiguities and conflicts; proposes functional/non-functional requirements, epics, stories and acceptance criteria. A maintainer can approve the draft and apply selected stories with their prerequisites.
- Sprint planning: uses recorded estimates, dates, capacity, active members, dependencies and completed-sprint velocity. Unknown estimates and velocity remain unknown. Unestimated stories are excluded from selection. Application is restricted to draft sprints and replaces their scope only after confirmation.
- Risks: overdue, explicitly blocked, unassigned and dependency-blocked work, remaining known points, completion progress and capacity utilization are calculated from PostgreSQL. Risk explanations must reference positive, relevant risk evidence. Model-written numerical risk statistics are rejected; the UI displays server-calculated values.
- Retrospectives: uses a completed sprint's immutable task delivery snapshot, goal, shared feedback and recorded history. Older sprints without task snapshots explicitly report unavailable incomplete-task history. Recurring topics require shared improvement/blocker feedback across multiple sprints.

Private feedback is visible only to its author and is excluded from agent context and LLM prompts. Shared feedback and all project text are treated as untrusted data. Execution history and draft outputs are private to the triggering user. Applying changes requires a project maintainer.

The project agents page includes review/edit/approve/reject/apply controls, execution history, verified metrics, feedback, explicit blockers and dependency editing. Agent work is rate limited, has a configurable deadline and maximum steps, and uses bounded provider retries. Structured logs include execution identifiers, steps, status and token counts; they exclude prompts and secrets. External LangSmith tracing is disabled.

## Local preview while the existing app remains running

The isolated preview uses frontend `http://localhost:5174`, backend `http://localhost:5083` and AI service `http://localhost:8001`. Existing servers on 5173/5080/8000 remain running. The preview uses the configured application database and an additive migration; approving or applying work in the preview affects that real project. Saved recommendations expose their original, immutable evidence snapshot to the triggering user. History lists omit the snapshot; loading an execution retrieves it for accurate review after project work changes.

From the repository root:

```powershell
python -m venv artifacts/milestone-9/venv
artifacts/milestone-9/venv/Scripts/python.exe -m pip install -r ai-service/requirements-dev.lock.txt
dotnet build backend/src/Api --no-restore --configuration Debug --output artifacts/milestone-9/backend-evidence
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Update-Database.ps1 -Configuration Debug
$env:VITE_ENABLE_AGENTS = 'true'
$env:VITE_API_BASE_URL = 'http://localhost:5083'
npm.cmd --prefix frontend run build -- --outDir ../artifacts/milestone-9/frontend
```

Run each preview service in its own terminal:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-AgentPreviewAi.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-AgentPreviewBackend.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Start-AgentPreviewFrontend.ps1
```

For a normal deployment, install the updated Python lock file, migrate the backend, build the frontend with `VITE_ENABLE_AGENTS=true` and start the existing service scripts. Current local `.env` files were preserved. Enable agents in the frontend environment when ready to upgrade the original servers.

## Configuration

Existing PostgreSQL, JWT and internal AI authentication settings remain required. Provider keys remain private in `ai-service/.env`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_ENABLE_AGENTS` | Disabled unless set to `true` | Enables the project agents route and navigation |
| `AGENT_LLM_MODEL` | Falls back to `LLM_MODEL` | Selects a model specifically for agents |
| `AGENT_MAX_STEPS` | `4` | Maximum graph steps, validated between 4 and 8 |
| `AGENT_TIMEOUT_SECONDS` | `120` | Total graph deadline, validated between 10 and 180 seconds |
| `LLM_TIMEOUT_SECONDS` | `40` | Existing per-provider request deadline |
| `LLM_MAX_RETRIES` | `1` | Existing retry limit; ambiguous timeouts are not retried |
| `Ai__RateLimitPermit` | `5` | Main API requests per user per minute; database generation limits also apply |

The preview selects `gemini-3.5-flash` for agents and a 60-second provider timeout because the configured lite model encountered temporary high-demand errors. The provider may return a newer model version name. The existing AI service's configuration is unchanged.

## Verification commands

```powershell
artifacts/milestone-9/venv/Scripts/python.exe -m pytest ai-service/tests -q
dotnet build backend/tests/Api.Tests --no-restore --configuration Debug --output artifacts/milestone-9/tests
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Test-AgentIntegration.ps1
$env:RUN_LIVE_AGENT_TESTS = '1'
$env:AGENT_LLM_MODEL = 'gemini-3.5-flash'
$env:LLM_TIMEOUT_SECONDS = '60'
artifacts/milestone-9/venv/Scripts/python.exe -m pytest ai-service/tests/test_live_agents.py -q -s
$env:E2E_API_BASE_URL = 'http://localhost:5083'
npm.cmd --prefix frontend exec -- playwright test --config frontend/playwright.agents.config.js
```

API tests create and remove isolated test schemas. The browser flow creates test users and projects through real APIs, executes all four agents, verifies edited approval without prior insertion, applies confirmed changes, checks feedback privacy and reload persistence, and covers desktop/mobile layouts. Browser artifacts are ignored under `frontend/artifacts/milestone-9`.

The separate evidence-history browser test verifies the original metric values remain unchanged after new work is added. It also recognizes explicitly identified provider outages and checks the saved failed-execution snapshot; unrelated application or validation errors still fail the test. The full four-agent live flow requires successful generation and does not relax provider errors.

## Manual verification

1. Open the preview, sign in and create or select a project. Open **AI agents**.
2. Describe a product and run Requirements. Edit an epic or story, approve, select stories with prerequisites, then confirm application. Check the backlog and acceptance criteria.
3. Configure estimates, dependencies and a draft sprint's dates/capacity. Run Sprint Planning, review its story selection and apply it. Check that active sprint scope is unaffected.
4. Mark a real unfinished task blocked and record a reason. Run Risk Analysis and compare its evidence with verified metrics. Approve and apply selected mitigation tasks.
5. Complete a sprint, submit shared feedback and a private note, then run Retrospective. Verify private text is absent, review the recommendation and apply selected next-sprint actions.
6. Reject a fresh draft and verify it cannot be applied. Change project work after generation and verify stale approval is rejected.

Analysis is bounded to 500 stories, 1000 tasks, six historical sprints and 100 shared feedback entries; oversized context fails explicitly. Provider availability and quota can interrupt live generation, producing a tracked failure. A third-party LangGraph checkpoint import currently emits a deprecation warning; it does not prevent execution.
