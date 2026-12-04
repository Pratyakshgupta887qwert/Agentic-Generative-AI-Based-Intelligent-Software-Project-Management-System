# AI generation endpoints

All main API routes start with `/api/projects/{projectId}/ai`, require real authentication/project access, and return the existing `{ "data": ... }` envelope. Browser POSTs require the authentication module's CSRF token. Never send LLM credentials from the browser.

| Method | Suffix | Purpose |
| --- | --- | --- |
| GET | `/capabilities` | Provider/model and whether credentials are configured; does not prove account quota |
| GET | `/generations` | Creator's latest 30 metadata records; clears expired drafts |
| GET | `/generations/{id}` | Read a private pending draft |
| GET | `/generations/by-request/{clientRequestId}` | Recover a request after interrupted browser communication |
| POST | `/generations` | Generate requirements, stories or tasks |
| POST | `/generations/{id}/approve` | Confirm and atomically save reviewed content |
| POST | `/generations/{id}/reject` | Discard a pending draft |
| GET | `/requirements` | Project's latest 20 approved requirement versions |

## Generation

```json
{
  "clientRequestId": "<new UUID>",
  "operation": "Requirements",
  "input": "I want to build an online learning platform for students and instructors.",
  "count": 4,
  "requirementsId": null,
  "userStoryId": null
}
```

`operation` is `Requirements`, `Stories` or `Tasks`. `input` accepts 20–16000 characters. `count` is an integer from 1 to 12, limiting stories/tasks. For Stories, `requirementsId` optionally loads an approved document in the same project instead of free text. Tasks requires `userStoryId`; the backend supplies that story's title, description and criteria, ignoring arbitrary task input.

HTTP 201 returns a generation with ID, client request ID, project, operation, status, provider/model, token counts, safe error code, result, created IDs, source-story ID/version, draft version and timestamps. A successful result is `Pending`; it has created no project content. History omits result content. Approved/rejected/expired records return no draft content. Errors use the application's existing Problem Details handling with sanitized messages.

## Approval

```json
{
  "expectedVersion": 2,
  "confirmSave": true,
  "result": { "stories": ["<complete reviewed story objects>"] },
  "selectedKeys": ["S1"],
  "epicId": null,
  "assigneeId": null
}
```

Supply the complete edited structured result, using the same shape as generation. Requirements has eleven named fields; stories/tasks are under `stories`/`tasks`. `selectedKeys` references suggestion keys, never database IDs. Requirements approval saves the complete document and uses an empty selection. Optional `epicId` applies to stories; optional `assigneeId` must be an eligible project member. A successful response is `Approved` with `createdIds`. Repeated confirmation returns the same IDs.

Reject with `{ "expectedVersion": 2 }`. Stale or expired drafts and changed source stories return 409. Invalid content/selection returns 400; insufficient access returns 403 or access-hidden 404; authentication returns 401; limits/quota return 429; unavailable configuration/services return 503; timeouts return 504; invalid provider output returns 502.

## Internal FastAPI contract

`GET /v1/capabilities` and `POST /v1/generate` require `X-AI-Service-Key`. Generation accepts camelCase `requestId`, `userId`, `projectId`, `operation`, `input` and `count`. The main API derives identity; browser callers cannot impersonate a user by choosing these IDs. The response has `result`, `provider`, `model`, `usage: { inputTokens, outputTokens }` and `promptVersion`. Missing credentials fail closed. FastAPI validation errors omit submitted input; provider errors expose safe codes/messages, not response bodies or secrets. `/health` is unauthenticated liveness.
