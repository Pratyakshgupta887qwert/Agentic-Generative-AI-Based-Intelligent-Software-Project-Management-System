# Authentication and account management

Milestone 4 uses React **JavaScript**, ASP.NET Core Web API, EF Core migrations and real PostgreSQL. The API owns authorization and account workflows. No users are seeded; only the `User` and `Admin` roles are seeded. Registration always grants `User`.

## Storage and session security

ASP.NET Identity's established version 3 password hasher uses salted PBKDF2-HMAC-SHA512 with 210,000 iterations. Passwords are 12–128 characters. Email is trimmed and lowercased, with a database normalization check and unique index. Public user DTOs exclude password hashes and session credentials.

The browser stores a 10-minute signed JWT in `agile.access` and a random 256-bit refresh credential in `agile.refresh`. Both cookies are HttpOnly, SameSite=Strict, host-only, and Secure in production. The refresh cookie is restricted to `/api/auth`. JavaScript stores no authentication tokens in localStorage or sessionStorage. Normal sessions use browser session cookies and expire on the server after one day; Remember me uses persistent cookies with an absolute 30-day session limit. Browser session restoration can restore session cookies, so server expiration is authoritative.

JWT issuer, audience, signature, algorithm, lifetime, session ID and active user are checked. Session validity and current roles are read from PostgreSQL on every authorized request. This costs database reads but makes logout, password changes, deactivation and role changes effective immediately. Refresh tokens are stored as SHA-256 hashes and rotate on each refresh. Spent tokens remain recorded until session cleanup; replay revokes that session. Transaction locks serialize refresh, login and password replacement. Password changes and resets revoke every session and unused reset token.

ASP.NET antiforgery protects **every unsafe authentication/account request**, including login, registration and logout. Fetch `/api/auth/csrf`, then send its returned request token as `X-CSRF-TOKEN` with `credentials: include`. Refresh this request token after identity changes. The antiforgery cookie is also HttpOnly. Exact CORS origins allow credentials; wildcard origins are not used.

The API also accepts Bearer JWTs, but browser login responses intentionally return only user data; tokens are written to cookies. Failures use consistent Problem Details; successful account responses use `{ data, message }`. Login errors and forgot-password responses do not disclose whether an account exists. Registration returns a generic 409 for a duplicate normalized email, so registration can still reveal that a supplied address is unavailable.

Sensitive endpoints share a fixed window limit of 10 attempts per IP per minute (`Auth__RateLimitPermit`). Rejections return 429 and Retry-After. Production deployments with multiple replicas should place a shared rate limiter at the gateway. Only trust configured reverse proxies when forwarding client IP/HTTPS information. Do not enable HTTP body logging or EF sensitive-data logging.

## Browser deployment

Use HTTPS and the same site for frontend and API (for example `app.example.com` and `api.example.com`). SameSite=Strict cookies cannot support unrelated frontend/API sites; deploy behind one site or deliberately review a different cookie/CSRF architecture. During local development open **http://localhost:5173**, with API **http://localhost:5080**. Mixing `127.0.0.1` and `localhost` prevents same-site authentication.

HttpOnly limits token theft through JavaScript but cannot prevent malicious scripts from acting as a signed-in user. Maintain normal XSS controls and a deployment-specific CSP. HTTPS, secret rotation, protected database access, encrypted production Data Protection keys, backups and retention are deployment responsibilities. Development antiforgery keys are persisted under the API's ignored `artifacts/data-protection` directory. Production uses ASP.NET Data Protection's hosting configuration; configure protected, persistent keys shared by replicas.

## Password recovery

Reset credentials are random, hashed in PostgreSQL, expire after 15 minutes, and are single use. Requesting another link invalidates earlier unused links. Email delivery uses configured SMTP with TLS; provider failures produce a generic public response and a sanitized operational warning. Without SMTP, production does not return or deliver reset tokens.

For local testing set `Auth__EnableResetPreview=true`. After requesting a reset, GET `/api/auth/development/reset-link?email=<encoded email>` returns an in-memory link **only in Development and only to a loopback client**. It is unavailable in production even if the flag is set. Development previews last 15 minutes and disappear when the API restarts. Do not expose the development API remotely.

Reset links carry the secret in a URL fragment, preventing it from reaching HTTP access logs or Referer headers. The reset page moves the secret into component memory and immediately removes the fragment from browser history. Refreshing that page requires reopening the original link.

Profiles support full name and an optional HTTPS image URL. Email, role and account status are read-only. Remote images make requests to their image host. Email verification is represented honestly as false for new accounts; this milestone does not implement a verification email flow or require verification for login.

## PostgreSQL transport and tests

Use the Npgsql key/value connection format, never a raw Neon URI. Invalid configuration fails with a sanitized message. On this workstation TCP 5432 timed out. `Database__UseNeonHttpsTunnel=true` enables an optional **development-only** Node 22.12+ tunnel: loopback TCP → certificate-validated TLS WebSocket → real Neon PostgreSQL. It uses Neon's direct hostname. Local Npgsql SSL is disabled only inside this loopback transport; the remote connection is encrypted and certificate validated. Startup, migration and API test scripts automatically own and stop their tunnel. Production uses direct PostgreSQL connectivity.

API tests create unique schemas, explicitly set their search path on connection opening, verify isolation, apply the real migration, and drop only those schemas. Startup search-path parameters alone are not reliable through Neon proxies. Browser tests create generated accounts with reserved `@e2e.example.invalid` addresses against the real API; their artifacts can contain generated test credentials and are ignored by Git. The browser-test API runs separately on port 5081 with a higher test-only rate limit and local reset preview.

Expired session/token records need a deployment retention/cleanup schedule. Spent refresh credentials must remain available for replay detection for the session's lifetime.
