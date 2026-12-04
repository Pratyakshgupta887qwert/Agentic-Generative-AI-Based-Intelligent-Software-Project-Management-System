# Environment variables

Setup copies each service's `.env.example` to `.env` only if missing. The root `.env.example` is a reference and is not automatically loaded. Local `.env` files are ignored by Git.

## Frontend: frontend/.env

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:5080` | Public backend URL, validated by Zod |

Vite reads this file; restart after changes. Production values are embedded at build time. Missing/invalid configuration is shown on the development-only `/development/status` page. Milestone 2 pages do not need backend configuration. Never put database, JWT or LLM secrets into any `VITE_` variable.

## Backend: backend/.env

| Variable | Example/default | Purpose |
| --- | --- | --- |
| `ASPNETCORE_ENVIRONMENT` | `Development` | Enables local Swagger/OpenAPI |
| `ASPNETCORE_URLS` | `http://localhost:5080` | API binding |
| `ConnectionStrings__DefaultConnection` | Blank | Secret Npgsql connection string |
| `Jwt__Secret` | Required for authentication | Random signing secret, at least 32 bytes |
| `Jwt__Issuer` | `ai-product-agile-manager` | Validated JWT issuer |
| `Jwt__Audience` | `ai-product-agile-manager` | Validated JWT audience |
| `Jwt__AccessMinutes` | `10` | Access lifetime, allowed 1–30 minutes |
| `Auth__FrontendUrl` | `http://localhost:5173` | Reset-link origin; HTTPS required in production |
| `Auth__EnableResetPreview` | `false` | Development + loopback-only reset-link preview |
| `Workspaces__EnableInvitationPreview` | `false` | Owner/admin development + loopback-only invitation preview |
| `Auth__RateLimitPermit` | `10` | Sensitive attempts per IP per minute; test host overrides it |
| `Database__UseNeonHttpsTunnel` | `false` | Optional development HTTPS PostgreSQL transport |
| `Smtp__Host`, `Smtp__Port`, `Smtp__From` | Blank / `587` / blank | Recovery delivery with TLS |
| `Smtp__Username`, `Smtp__Password` | Blank | Optional SMTP provider credentials |
| `AiService__BaseUrl` | `http://localhost:8000` | FastAPI server-to-server URL |
| `AiService__ApiKey` | Required for AI | Match private `AI_SERVICE_API_KEY`; at least 32 characters |
| `Cors__AllowedOrigins__0` | `http://localhost:5173` | Exact allowed browser origin |

Double underscores map to nested ASP.NET configuration. `Start-Backend.ps1` imports literal `.env` values as process variables before starting ASP.NET Core, which does not read `.env` by itself. Existing process variables take precedence. Use a fresh terminal after changes to imported values.

An additional local origin may use `Cors__AllowedOrigins__1=http://127.0.0.1:5173`. Use exact trusted origins. Database configuration is optional for liveness and required for readiness. Use [Neon's Npgsql format](../database/neon-setup.md), not a raw PostgreSQL URI.

## AI service: ai-service/.env

| Variable | Example/default | Purpose |
| --- | --- | --- |
| `APP_ENV` | `development` | `development`, `test`, `production`; controls API docs |
| `HOST` | `127.0.0.1` | Startup-script Uvicorn binding |
| `PORT` | `8000` | Validated port, 1–65535 |
| `DATABASE_URL` | Blank | Reserved secret PostgreSQL URI for later RAG |
| `LLM_PROVIDER` | `.env.example`: `gemini`; absent: `openai` | `gemini`, `openai` or `anthropic` |
| `LLM_API_KEY` | Blank | OpenAI/Anthropic credential, or Gemini fallback; `OPENAI_API_KEY` is an alias |
| `GEMINI_API_KEY` | Blank | Gemini credential; `GOOGLE_API_KEY` is an alias |
| `LLM_MODEL` | Blank | Provider default: `gemini-3.5-flash-lite`, `gpt-4.1-mini`, or `claude-sonnet-4-5` |
| `AI_SERVICE_API_KEY` | Required for AI | Same private key as backend `AiService__ApiKey` |
| `LLM_TIMEOUT_SECONDS` | `40` | Per-provider request timeout, 5–60 seconds |
| `LLM_TOTAL_TIMEOUT_SECONDS` | `100` | Total generation deadline including retries, 10–120 seconds |
| `LLM_MAX_OUTPUT_TOKENS` | `6000` | Output budget, 1000–12000 tokens |
| `LLM_MAX_RETRIES` | `1` | Retry transient 429/5xx responses, 0–2 retries; timeouts are not retried |
| `AI_RATE_LIMIT_PER_MINUTE` | `5` | FastAPI requests per user per process; backend also enforces 5/minute in PostgreSQL |
| `AI_MAX_CONCURRENT` | `4` | FastAPI simultaneous generations per process, 1–20 |
| `EMBEDDING_MODEL` | Blank | Future embedding model selection |
| `ALLOWED_FRONTEND_ORIGIN` | `http://localhost:5173` | Reserved; browser currently calls ASP.NET Core only |

Pydantic Settings reads the service-local `.env` independently of working directory. Process variables override it. Credentials use `SecretStr` to redact object representations. The startup script reads only host/port and does not print credentials. Restart FastAPI after changes.

## Required now

Milestones 4–6 require real PostgreSQL and a randomly generated JWT signing secret. Milestone 6 adds no required environment variables and works without FastAPI or LLM credentials. SMTP is required for production recovery/invitation delivery; development has explicitly enabled local previews. Secrets belong in private environment/secret configuration with separate values per environment. See [authentication security](../architecture/authentication.md) for cookie, origin and transport requirements.

Milestone 7 adds the matching internal service key and a cloud provider credential. Run `scripts/Configure-AiAuthentication.ps1` to create missing matching internal keys without displaying them. Cloud API billing/quota and model access must be enabled for the selected provider. Requirements/stories input accepts 20–16000 characters; a generation returns at most 12 stories or tasks. Browser and main API generation deadlines are 160 and 130 seconds respectively. See the [AI runbook](milestone-7-verification.md).

Milestone 2 introduces no required environment variables. Optional test-runner variable `E2E_BROWSER_CHANNEL` selects an installed browser (`chrome` by default, or `msedge`). It is a PowerShell process variable, not a public Vite variable. Theme and sidebar preferences use local storage; form contents and passwords are not persisted.
