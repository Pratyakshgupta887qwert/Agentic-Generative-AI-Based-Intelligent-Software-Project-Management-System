# Agile API

Base: `/api/projects/{projectId}/agile`. Authentication and workspace membership are required. Unsafe requests require the `X-CSRF-TOKEN` header from `/api/auth/csrf`. Responses use the existing `{ data, message }` envelope; safe failures return the application's consistent error format. Create returns 201, normal reads/writes 200, invalid input 400, unauthenticated 401, insufficient role 403, inaccessible/missing resource 404 and stale versions/lifecycle conflicts 409.

| Method | Relative route | Purpose |
| --- | --- | --- |
| GET | `/context` | Project roles, eligible members, epics, sprint totals, story options and reports |
| GET | `/reports` | Current database work totals |
| POST | `/epics` | Create epic |
| GET / PUT / DELETE | `/epics/{id}` | Read/edit/delete epic |
| GET / POST | `/stories` | Paginated list / create story |
| GET / PUT / DELETE | `/stories/{id}` | Story details/edit/delete |
| PUT | `/stories/{id}/status` | Versioned workflow move |
| POST | `/stories/{id}/refine` | Mark ready after validation |
| PUT | `/backlog/order` | Replace complete open backlog order |
| POST | `/stories/{storyId}/criteria` | Add acceptance criterion |
| PUT / DELETE | `/stories/{storyId}/criteria/{id}` | Edit/check/delete criterion |
| GET / POST | `/tasks` | Paginated task list / create |
| GET / PUT / DELETE | `/tasks/{id}` | Task details/edit/delete |
| PUT | `/tasks/{id}/status` | Persist board move |
| GET / POST | `/tasks/{id}/comments` | List/add comments |
| PUT / DELETE | `/tasks/{taskId}/comments/{id}` | Edit/delete comment |
| GET | `/tasks/{id}/activity` | Most recent 50 task activities |
| POST | `/sprints` | Create draft sprint |
| GET / PUT / DELETE | `/sprints/{id}` | Details/edit/delete draft |
| PUT | `/sprints/{id}/plan` | Confirm selected story IDs |
| POST | `/sprints/{id}/start` | Confirm start |
| POST | `/sprints/{id}/complete` | Confirm completion/carryover |

Updates and deletions supply `expectedVersion` from the latest response. Deletions additionally supply the exact `confirmationName`. Criterion updates use the criterion version; criterion creation uses the story version. Backlog ordering uses the context version and all open unplanned `storyIds`.

Story/task list parameters include `page` (starting at 1), `pageSize` (max 100), `search`, `status`, `priority`, `assigneeId`, `sprintId` and `epicId`. Stories additionally support `unplannedOnly`, `includeDone`, `refined` and `manualOrder`. List responses contain `items`, `totalCount`, `page` and `pageSize`.

Story fields: `title`, `description`, `epicId`, `priority`, `status`, nullable whole `storyPoints` (0–100), nullable `assigneeId`, and `allowOverCapacity` for estimate changes. Sprint links are managed through the confirmed plan API.

Task fields: `title`, `description`, nullable `userStoryId`, `priority`, `status`, nullable `assigneeId`, nullable `estimatedHours`, `actualHours` and nullable ISO `dueDate` (normalized to UTC). Hour values are nonnegative and rounded to two decimals.

Sprint fields: `name`, `goal`, ISO date `startDate`/`endDate`, `capacity` (0–1000). Plan body: `{ storyIds, expectedVersion, confirmChanges: true, allowOverCapacity, confirmActiveChanges }`. Start body: `{ expectedVersion, confirmChanges: true, allowOverCapacity }`. Complete body: `{ expectedVersion, confirmChanges: true, returnUnfinishedToBacklog }`.

See [Agile architecture](../architecture/agile-management.md) for permissions, lifecycle and storage rules.
