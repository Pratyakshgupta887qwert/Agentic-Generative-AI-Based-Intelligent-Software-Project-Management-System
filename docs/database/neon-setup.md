# Neon PostgreSQL and pgvector

Database credentials are not configured. EF Core/Npgsql connectivity and a readiness endpoint are prepared. Milestone 1 creates no application tables or migrations.

## Create a database

1. Sign in at https://console.neon.tech and create `ai-product-agile-manager`.
2. Choose a nearby region. Select the development branch, database and role in the connection dialog.
3. Copy the actual connection details privately. Use the supplied host/database/role/password. A pooled host may be used for runtime; retain a direct connection for future migration tooling.
4. In the SQL Editor for that database, enable and verify pgvector:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';
SELECT version();
```

No vector table, dimensions or embedding model are selected yet. Provider documentation: https://neon.tech/docs/extensions/pgvector.

## Backend connection

Edit the ignored local file:

```powershell
code .\backend\.env
```

Convert actual Neon details to Npgsql format:

```dotenv
ConnectionStrings__DefaultConnection="Host=<actual-neon-host>;Database=<actual-database>;Username=<actual-role>;Password=<actual-password>;SSL Mode=VerifyFull;Channel Binding=Require;Timeout=10"
```

Angle-bracket values are placeholders, not credentials. Npgsql connection-string quoting is needed when a value contains a semicolon or quote. A raw `postgresql://` URI is a different format and cannot be pasted directly into this backend setting.

Restart in a fresh terminal and check readiness:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Backend.ps1
# Another terminal:
Invoke-RestMethod 'http://localhost:5080/api/health/ready'
```

HTTP 200 and PostgreSQL `healthy` confirm a real connection. HTTP 503 means unconfigured/unreachable. Public health responses do not expose credentials. `/api/health` is independent API liveness.

For later RAG, put the actual PostgreSQL URI with provider-recommended SSL settings into ignored `ai-service/.env` `DATABASE_URL`. It is unused in this milestone. Do not create the full schema or download local models now.
