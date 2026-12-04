# Core Agile management

Milestone 6 uses React JavaScript, ASP.NET Core and PostgreSQL. Agile operations call the main API directly and do not call FastAPI, an LLM or an AI agent. Future AI integration must preserve the confirmation workflow.

## Data and migration

`Epic`, `UserStory`, `AcceptanceCriterion`, `ProjectTask`, `TaskComment` and `Sprint` live in `Domain/Agile`. The existing task table is expanded in migration `20261122124614_CoreAgileManagement`; it is not replaced. Existing assignees and due timestamps survive the column renames, Open becomes Backlog, Completed becomes Done, and existing InProgress tasks retain their state.

Composite foreign keys prevent stories from referencing an epic/sprint in another project and tasks from referencing a story in another project. Enum, date, point and hour constraints protect the stored data. A partial unique PostgreSQL index permits at most one active sprint per project. Version columns implement optimistic concurrency. Workspace and project locks serialize writes with workspace membership changes; stale client versions return 409 and require review.

Deleting a story with tasks or an epic with stories is blocked until links are removed. Draft sprint deletion unlinks its stories. Task deletion removes comments. Activity retains readable history when an item is deleted. Projects containing Agile work must be archived, preserving delivery history.

## Permissions

All reads require workspace membership. Maintainers are workspace owners/admins, the project owner and assigned team leads. Contributors are writable members of the project's team, or writable workspace members when no team is assigned. Maintainers can manage epics, sprints and planning. Contributors can create and update stories/tasks, refine stories and comment. Story/task deletion is limited to their creator/reporter or a maintainer. Comment edits/deletion are limited to the author or a maintainer. Workspace viewers and archived projects are read only. Assignees must be active project members with write permission. Backend checks apply to every operation.

## Work lifecycle

Stories and tasks use Backlog, To Do, In Progress, In Review and Done. API enum values use `ToDo`, `InProgress` and `InReview`. Moves proceed one step forward/backward; Done reopens in review. A story can finish only when it has acceptance criteria, all criteria are checked and all child tasks are Done. Tasks beneath a Done story cannot change until the story reopens. Work in completed sprints is immutable; discussion can continue.

Refinement requires a meaningful description, an estimate and acceptance criteria. The standard story format builder is a local text editor, without AI generation. Priority sorting, search, epic grouping and manual ordering use persisted records. Manual ordering is available only for the complete unfiltered, ungrouped open backlog; paginated subsets cannot overwrite the full order.

## Sprint lifecycle and confirmation

Sprints move Draft → Active → Completed. Starting requires a goal, positive capacity, unfinished selected stories and dates containing UTC today. Another active sprint is blocked. Only draft sprints can be deleted. Completed sprints cannot be edited.

Planning stages selections in React state and saves only after a confirmation dialog. The API also requires `confirmChanges=true`; active scope changes additionally require `confirmActiveChanges=true`. Over-capacity plans/start require `allowOverCapacity=true`. The UI warns about unestimated work, which counts as zero known points. Completed stories cannot move between sprints.

Completion explicitly confirms whether unfinished work returns to the backlog. Tasks are preserved with their current states. Completed sprint point/story totals retain a snapshot, including planned work returned to the backlog. This prevents later changes from rewriting delivery history.

## Board and reports

Desktop drag-and-drop calls the same versioned status API as keyboard/touch move menus. Failed moves leave server state unchanged and show an error. Refreshing the page reconstructs columns from PostgreSQL. Counts disclose when only a paginated subset is loaded.

Reports show total/completed stories, open/completed tasks, known/remaining story points, estimated/actual/remaining hours and sprint points. Remaining hours sum `max(estimated - actual, 0)` for unfinished tasks. Unestimated work adds no fabricated estimates. Advanced analytics are outside this milestone.

Browser authentication continues to use HttpOnly cookies, CSRF headers and credentialed requests; see [authentication security](authentication.md).
