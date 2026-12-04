# Workspaces, teams, projects and dashboard

Milestone 5 uses React JavaScript, ASP.NET Core services and EF Core/PostgreSQL. The public marketing previews remain illustrative; authenticated management screens use real APIs and stored records.

## Membership and permissions

Creating a workspace creates its owner membership atomically. Workspace membership is independent of the application's global `User`/`Admin` authentication roles: a global administrator does not automatically gain access to other users' workspaces.

| Operation | Owner | Workspace admin | Member | Viewer |
| --- | --- | --- | --- | --- |
| Read workspace, teams, projects and activity | Yes | Yes | Yes | Yes |
| Edit workspace and manage memberships/invitations | Yes | Yes | No | No |
| Create team | Yes | Yes | No | No |
| Edit team and membership | Yes | Yes | If team lead | No |
| Create project | Yes | Yes | Yes | No |
| Edit/archive/delete project | Yes | Yes | If project owner | No |
| Delete empty workspace | Yes | No | No | No |

Workspace memberships use a composite workspace/user key. Team membership references that key and a composite team/workspace key. Project team assignments reference the same composite team/workspace key; project ownership references a workspace membership. These foreign keys prevent cross-workspace team assignments and orphaned ownership.

The API checks membership on all reads and writes. Inaccessible workspace, team and project IDs return 404. Authenticated read-only users attempting a mutation return 403. Mutations lock the workspace row and persist their activity records in the same transaction. React guards and button visibility improve usability; they do not authorize requests.

## Invitations

Owners and workspace admins invite an email address as Member or Viewer, optionally assigning a team. Tokens are 256 random bits, stored only as SHA-256 hashes, expire after seven days, and require both the token and a signed-in account matching the normalized invited email. Acceptance creates membership and optional team membership atomically. Invitations can be accepted, declined or revoked once. Resending replaces the old pending invitation. Email metadata responses never include the token or its hash.

Configured SMTP sends invitation emails over TLS. Without SMTP, enable `Workspaces__EnableInvitationPreview=true` in local `backend/.env`. An authenticated workspace owner/admin on a loopback connection can retrieve a development link from:

```text
GET /api/invitations/development/link?workspaceId=<id>&email=<encoded email>
```

This method is unavailable outside Development, even when the flag is enabled. The link is retained only in memory until expiry or server restart. Open it in a browser signed in as the invited email; alternatively, register/sign in from the link. Authentication redirects preserve the fragment. The invitation page removes the secret fragment from browser history and keeps it in component memory. Refreshing the review page requires reopening the original invitation link.

SMTP delivery is not configured in the local example. An invitation record does not imply that an email was delivered. Production requires a configured mail provider; email delivery failure is logged without addresses, message contents, credentials or tokens.

## Projects, teams and deletion

Project statuses are Planning, Active, On Hold (`OnHold` in the API), Completed and Archived. Scrum/Kanban is the stored initial workflow preference. Project dates use PostgreSQL date columns; end date cannot precede start date. Goals are stored independently from description. Search uses parameterized, case-insensitive name/description filtering and escapes wildcard characters. Pagination and status filters run in PostgreSQL.

Deletion requires the exact resource name, validated by the API as well as the confirmation dialog. Workspaces must have no projects or teams. Teams must be unassigned from projects; deleting them revokes their pending invitations and preserves workspace memberships. Team membership changes must retain a lead. A workspace member who owns projects or is the last team lead cannot be removed.

Projects must be archived before permanent deletion, and projects containing task records cannot be deleted. Project activity remains in the workspace after project deletion, with its project reference cleared. Deleting an empty workspace removes its membership, invitation and activity records.

## Dashboard and workspace switching

The dashboard derives workspace/project totals, active/completed counts, assigned/overdue tasks, recent projects, recent activity and the next 30 days' deadlines from the database. Workspace totals include all memberships; project, task, activity and deadline sections use the selected workspace. The service validates that selection before querying it. There are no seeded projects or hardcoded analytics.

An initial `ProjectTasks` table supplies honest task counts and assignment/deadline summaries. It has no task management API or workflow in this milestone; no task records are seeded. Empty-table aggregates yield zero. Task management and boards belong to later milestones.

The selected workspace is an optional local browser preference keyed by user ID. Selection is restricted to the server-returned membership list, persists across reloads, remains stable when a new workspace is created, and falls back safely after membership/workspace removal. Project pagination resets for a different workspace. This browser preference is never trusted for authorization.

## Implementation and verification

Domain models are in `backend/src/Domain/Workspaces`; DTOs/interfaces are in `Application/Workspaces`; services, access policy, email delivery and dashboard queries are in `Infrastructure/Workspaces`. `WorkspaceModelConfiguration` defines constraints and relationships. The `WorkspaceTeamProjectManagement` migration adds the tables to the existing authentication database.

React management pages are in `frontend/src/pages/management`. Components/forms, query helpers and workspace switching are in `components/management`; the workspace context/provider and API service are shared by those pages.

PostgreSQL integration tests use isolated schemas and verify CRUD, permissions, deletion safeguards, invitation recipient/token/expiration/replay behavior and database-derived dashboard values. Browser tests create real accounts/resources through the API and exercise the application on desktop/mobile. SMTP transport is recorded in integration tests; local browser tests use the gated invitation preview. No authentication or resource APIs are mocked.
