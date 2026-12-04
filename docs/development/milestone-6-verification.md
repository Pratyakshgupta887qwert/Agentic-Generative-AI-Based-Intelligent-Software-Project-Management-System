# Milestone 6 verification

Date: 2026-11-22. Stack: React JavaScript, ASP.NET Core 10, EF Core and PostgreSQL. No AI service or provider is required for the Agile workflow.

## Implemented scope

Epics, stories, acceptance criteria, tasks, comments and sprints persist in PostgreSQL. The module includes CRUD, assignment, priority/estimates/dates, refinement, searchable/filterable backlog, manual backlog ordering, confirmed sprint planning, capacity warnings, sprint lifecycle, persisted Kanban moves, task details/activity and current-work reports. Project roles and relationships are enforced by the backend.

## Files changed

- `backend/src/Domain/Agile/AgileEntities.cs`: Agile model, statuses and priorities.
- `backend/src/Application/Agile/AgileContracts.cs`: validated DTOs and service interface.
- `backend/src/Infrastructure/Agile/`: CRUD, permissions, workflows, planning, comments and reporting services.
- `backend/src/Infrastructure/Persistence/AgileModelConfiguration.cs`, `AppDbContext.cs`, `Migrations/20261122124614_CoreAgileManagement*` and model snapshot: constraints, relationships, concurrency, indexes and existing-task migration.
- `backend/src/Domain/Workspaces/WorkspaceEntities.cs`, workspace model configuration, dashboard/project service: shared task model and project deletion safeguards.
- `backend/src/Api/Controllers/AgileController.cs`, `GlobalExceptionHandler.cs`, infrastructure DI: API endpoints, safe conflicts and service registration.
- `backend/tests/Api.Tests/AgileEndpointTests.cs`, auth test helper and management tests: PostgreSQL CRUD/lifecycle/permissions/migration checks.
- `frontend/src/pages/agile/`, `components/agile/`, `services/agile-api.js`, `layouts/project-layout.jsx`, `routes/app-routes.jsx`: actual API pages, reusable forms/dialogs, board and project navigation.
- `frontend/tests/agile.spec.js`: real browser delivery workflow.
- Startup/database/test/verification scripts, README and architecture/API/setup documentation.

## Run

Run these from the repository root. Configure the ignored `backend/.env` and `frontend/.env` first. Stop an existing backend before applying a migration that renames columns.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Setup.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Update-Database.ps1
# Separate terminals:
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Backend.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Frontend.ps1
# Optional; no Agile dependency:
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-AiService.ps1
```

Open http://localhost:5173. The API runs at http://localhost:5080. Register your own account; there are no hardcoded login credentials or seeded project records. Use `localhost` consistently for cookie authentication.

Required variables: `ConnectionStrings__DefaultConnection`, a random `Jwt__Secret`, `Jwt__Issuer`, `Jwt__Audience`, `Auth__FrontendUrl`, `Cors__AllowedOrigins__0` and frontend `VITE_API_BASE_URL`. Existing example defaults cover the local issuer/audience/origins. Optional `Database__UseNeonHttpsTunnel=true` handles networks blocking PostgreSQL TCP. SMTP and AI variables are not required for Milestone 6. See [environment variables](environment-variables.md).

## Automated verification

| Check | Result |
| --- | --- |
| Release solution build | Passed, zero warnings/errors |
| Vite production build | Passed |
| Oxlint | Passed, no warnings |
| Prettier check | Passed |
| PostgreSQL/API suite | 20 unique tests passed across initial and focused rerun |
| Environment loader | 3 checks passed |
| Main database migration | Applied successfully |
| Local backend, PostgreSQL readiness and frontend | HTTP 200 |
| Browser CORS | Exact localhost origin and credentials allowed |
| Desktop/mobile Agile workflow | 2 passed, 5.6 minutes; no browser runtime/console errors |

The initial API run passed 18 of 20 tests. Two test issues were corrected: the assertion now accommodates PostgreSQL microsecond timestamp precision, and the legacy fixture creates the required workspace-owner membership before inserting its project. Both corrected tests passed on the focused rerun. Database tests use unique schemas and remove only those schemas after execution. No schema test uses the application's public tables.

Five Agile integration tests cover CRUD and criterion/comment edits/deletion, refinement, search/order, cross-project references, eligible assignees, stale updates, board transitions and persistence, completion prerequisites, reports, sprint confirmations/capacity/overlap/carryover/snapshots/draft deletion, viewers/contributors/leads/outsiders, archived projects, unauthenticated calls and legacy task preservation/database constraints. The other 15 tests cover existing authentication, workspace/team/invitation/project behavior and health.

Browser verification passed the full real-API flow on desktop and mobile: workspace/project creation, epic/story/task creation, standard story formatting, criteria/refinement, task movement and reload persistence, comments/activity, confirmed over-capacity planning, sprint start, story completion, sprint completion, reports and completed-work permissions. Desktop uses native drag-and-drop; mobile uses the accessible status menu. The first browser run identified a timing issue in the drag test and delayed checkbox feedback. The test now waits for completed moves, and checkboxes display the pending choice while saving and revert on failure. Corrected browser tests passed. Project breadcrumbs and titles now recognize the Agile routes.

Screenshots are saved in the ignored `frontend/artifacts/milestone-6/` folder. Board and planning layouts were inspected; desktop and mobile overflow checks passed.

Commands:

```powershell
dotnet build .\backend\AiProductAgileManager.sln --no-restore --configuration Release
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Test-Authentication.ps1 -Configuration Release -NoBuild
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e -- agile.spec.js --project=desktop --project=mobile --workers=1
```

## Manual verification

1. Register/login and create a workspace/project. Choose Scrum or Kanban.
2. Open Backlog. Create/edit an epic and story; add description, priority, points, assignee and acceptance criteria. Mark the story ready.
3. Add a child task with description, estimate/actual hours, priority and due date. Open Board, move it through adjacent states, then reload to verify persistence. Add/edit/delete a comment and inspect activity.
4. Create a draft sprint. Select/remove stories on its planning page. Verify changes are unsaved until confirmation, review capacity, confirm the plan and reload.
5. Start the sprint. Attempt to start another sprint in the same project and verify rejection.
6. Complete task work and criteria, then use the story dialog to move the story through review to Done. Try finishing a story with incomplete criteria/tasks and verify rejection.
7. Complete the sprint, explicitly confirming unfinished carryover when necessary. Verify its history and Reports totals. Completed sprint scope should remain read only.
8. Test a viewer, team member/lead and unrelated account. Direct API access must obey the same permission rules as the UI.
9. Verify name confirmation/deletion safeguards and desktop/mobile layouts. Include planned stories in the backlog when reviewing sprint-linked stories.

## Limits and trade-offs

Desktop drag-and-drop uses native browser events; touch and keyboard users use persisted move menus. Backlog drag/manual ordering requires the complete open unfiltered list. Lists are paginated and display loaded/total counts. Estimates are not fabricated for unestimated work. Completed sprint snapshots preserve delivery totals; advanced analytics and AI are deliberately outside scope.

Browser tests use actual PostgreSQL and create distinct `E2E` resources/accounts. Run them against a dedicated test/development database. No auth/resource API mocks are used. SMTP transport is not exercised in this milestone. The local Neon database uses the development HTTPS tunnel because this network blocks port 5432.

Completion status: complete. The migration is applied to the configured local PostgreSQL database, and the updated backend and frontend are running on localhost. Milestone 7 has not been started.
