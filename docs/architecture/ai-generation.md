# Milestone 7: real LLM generation

The browser calls authenticated ASP.NET Core endpoints. The main backend checks workspace/project access, applies database-backed generation limits, loads approved requirements or a real source story, and calls FastAPI using a private service key. Python owns provider communication, versioned prompts, JSON schema generation and Pydantic validation. PostgreSQL access and project mutations remain in ASP.NET Core.

## Providers and output

`LlmProvider` is the provider abstraction. Adapters use OpenAI Responses with strict JSON schema and `store=false`, Anthropic Messages with a forced structured-output tool, or Gemini generateContent with JSON schema. The Anthropic tool is an output contract; it never executes application actions. No production provider supplies canned output or silently falls back to fabricated content.

`app/prompts/generation.py` contains versioned instructions and treats submitted project text as untrusted data. No browsing, tool execution or project writes are available to the model. Prompt isolation reduces injection risk; it cannot prove that generated content is correct. All output requires human review and React displays text without interpreting HTML.

Requirements include overview, problem, target users, objectives, functional/non-functional requirements, features, assumptions, dependencies, risks and questions. Stories use the standard role/feature/benefit sentence, priority, suggested points, acceptance criteria and dependencies. Tasks include a suggested role, hours, skills and dependencies. Pydantic rejects missing/extra fields, invalid estimates, invalid story syntax, duplicate references, unknown dependencies and cycles. ASP.NET Core revalidates generated output and edited approval payloads independently. Zod performs equivalent review validation in the browser.

## Review and persistence

Successful generation creates an `AiGeneration` with status `Pending`, not project work. Reviewers can edit and select suggestions; approval requires `ConfirmSave=true`, the current draft version and a nonempty valid selection for stories/tasks. Every selected dependency must also be selected or explicitly removed during editing.

Approval locks workspace/project state and uses one transaction to insert a versioned `ProjectRequirements` document, backlog stories with acceptance criteria, or tasks attached to the recorded source story. Contributors may generate stories/tasks; maintainers generate/approve requirements. Drafts are private to their creator. Viewers and archived projects cannot generate or approve. Tasks are refused when the source story changed, finished, was deleted or belongs to a completed sprint. Suggested roles never resolve to people automatically; a reviewer can select an eligible real member in the confirmation dialog. Dependencies are preserved as readable prerequisite titles in descriptions, matching the existing Agile model rather than introducing a dependency engine.

Generation IDs supplied by the client are unique per user and prevent duplicate cloud calls on repeated requests. Repeated approval returns the original created IDs. Rejection removes the draft content and inserts nothing. Optimistic versions and database/project locking protect competing decisions.

## Reliability and privacy

Both services validate sizes and enforce rate limits. The backend enforces five requests per user per minute and one active request across projects in PostgreSQL. FastAPI limits per-user requests and total concurrency in memory. Its limits are per process; multi-worker global concurrency needs shared coordination in a later deployment.

Provider calls have per-attempt and total deadlines. Transient 429/5xx responses use bounded retries and jitter. Exhausted OpenAI quota, authentication failures, malformed output, and ambiguous timeouts are not retried. The main API deadline covers streaming the response body too. Fixed provider destinations and disabled redirects keep credentials on configured endpoints; the main API requires HTTPS for FastAPI except development loopback. Internal/provider headers are redacted from diagnostics.

`AiGenerations` records user/project, operation, provider/model, prompt version, input/output tokens when available, status, safe error code and timestamps. Original prompts are not stored. Pending output is needed for review and expires after 48 hours. History access clears expired content and recovers interrupted requests; approved/rejected content is cleared immediately. Expired content in inactive projects is not physically purged until history is accessed; production retention scheduling remains a deployment consideration. Approved requirements remain intentional project data.

The existing `AiRequirementsGeneration` EF migration supplies Milestone 7 tables and constraints. No duplicate migration was created. Unfinished RAG source files were preserved, but their unmigrated entities are excluded from the active context model; document QA/agents are outside this milestone. Existing Agile features remain independent of AI availability.
