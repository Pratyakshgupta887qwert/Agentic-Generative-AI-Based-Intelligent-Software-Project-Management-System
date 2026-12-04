# Milestone 5 API

All endpoints require a valid session. Browser requests use HttpOnly cookies with `credentials: include`; all unsafe `/api` methods require `X-CSRF-TOKEN` from `/api/auth/csrf`. Responses use `{ data, message? }` or Problem Details for errors.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET / POST | `/api/workspaces` | List accessible workspaces / create workspace |
| GET / PUT / DELETE | `/api/workspaces/{id}` | Read / edit / delete empty workspace |
| GET | `/api/workspaces/{id}/members` | Workspace members |
| PUT / DELETE | `/api/workspaces/{id}/members/{userId}` | Change membership role / remove member |
| GET | `/api/workspaces/{id}/activity` | Latest 30 workspace activities |
| GET / POST | `/api/workspaces/{id}/teams` | List teams / create team |
| GET / PUT / DELETE | `/api/teams/{id}` | Team details and members / edit / delete unassigned team |
| PUT | `/api/teams/{id}/members` | Add/update existing workspace member `{ userId, role }` |
| DELETE | `/api/teams/{id}/members/{userId}` | Remove team member, preserving a lead |
| GET / POST | `/api/workspaces/{id}/invitations` | List sent invitations / invite email |
| GET | `/api/invitations` | Current user's pending, unexpired invitations |
| GET | `/api/invitations/{id}` | Invitation metadata for the invited user |
| POST | `/api/invitations/{id}/respond` | `{ token, decision: "Accept" or "Reject" }` |
| POST | `/api/invitations/{id}/revoke` | Workspace administrator revokes pending invitation |
| GET | `/api/projects` | Accessible projects, paginated and filtered |
| POST | `/api/projects` | Create project owned by the current user |
| GET / PUT / DELETE | `/api/projects/{id}` | Read / edit / delete archived, task-free project |
| POST | `/api/projects/{id}/archive` | Archive project |
| GET | `/api/dashboard?workspaceId={id}` | Real dashboard values for an accessible workspace |

Workspace/team requests: `{ name, description }`. Names are 2–100 characters, descriptions up to 4000. DELETE workspace/team/project bodies require `{ confirmationName }` matching the exact current name.

Invitation request: `{ email, teamId: null or GUID, role: "Member" or "Viewer" }`. Team roles are `Lead`/`Member`. Workspace role updates allow `Admin`/`Member`/`Viewer`; ownership cannot be reassigned through a membership request.

Project request:

```json
{
  "workspaceId": "<accessible workspace GUID>",
  "name": "Project name",
  "description": "Scope and context",
  "goals": "Expected outcomes",
  "teamId": null,
  "status": "Planning",
  "startDate": null,
  "endDate": null,
  "methodology": "Scrum"
}
```

Dates use `YYYY-MM-DD`; status is `Planning`, `Active`, `OnHold`, `Completed` or `Archived`; methodology is `Scrum`/`Kanban`. A project cannot change its workspace. Owner ID is derived from the authenticated user at creation and cannot be spoofed by a request.

Project query parameters: optional `workspaceId`, `search` (up to 200 characters), `status`; `page` defaults to 1 and `pageSize` to 12 (maximum 100). Result data contains `{ items, totalCount, page, pageSize }`.

Creation returns 201; reads/updates/confirmed deletions return 200. Validation uses 400, missing/inaccessible resources 404, insufficient membership role 403, dependent data and consumed invitations 409, unauthenticated access 401, and invitation rate limits 429.
