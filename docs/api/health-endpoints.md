# Health API contracts

Timestamps are UTC ISO 8601; health responses use `Cache-Control: no-store`. Authentication belongs to a later milestone.

| Service | Endpoint | Result |
| --- | --- | --- |
| ASP.NET Core | `GET /api/health` | HTTP 200 when API is running, independent of database/LLM |
| ASP.NET Core | `GET /api/health/ai-service` | HTTP 200 for verified FastAPI health; HTTP 503 when unavailable |
| ASP.NET Core | `GET /api/health/ready` | HTTP 200 for reachable PostgreSQL; HTTP 503 when absent/unreachable |
| FastAPI | `GET /health` | HTTP 200 when FastAPI is running, independent of database/LLM |

Backend liveness response:

```json
{
  "service": "backend",
  "status": "healthy",
  "timestamp": "2026-11-22T00:00:00Z",
  "checks": { "api": { "status": "healthy", "description": "API is running." } }
}
```

FastAPI response:

```json
{
  "service": "ai-service",
  "status": "healthy",
  "timestamp": "2026-11-22T00:00:00Z"
}
```

The backend AI-service endpoint wraps Python health into the backend response contract with a `checks` map. React validates the contract with Zod and displays loading/running/unavailable states.

Development documentation: backend `/swagger/index.html`, `/openapi/v1.json`; FastAPI `/docs`, `/openapi.json`. Both services hide documentation in production. Backend failures use Problem Details.
