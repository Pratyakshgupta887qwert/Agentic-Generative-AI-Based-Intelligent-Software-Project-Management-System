# Authentication API

Browser requests use `credentials: include`. Unsafe requests also require `X-CSRF-TOKEN` obtained from GET `/api/auth/csrf`. JSON property names use camelCase. Successful responses are `{ data, message? }`; errors are Problem Details with appropriate 400, 401, 403, 409, 429 or 500 status.

| Method | Path | Request / result |
| --- | --- | --- |
| GET | `/api/auth/csrf` | `data.token`, paired with HttpOnly antiforgery cookie |
| POST | `/api/auth/register` | `fullName, email, password, confirmPassword, acceptTerms`; 201 with user and session cookies |
| POST | `/api/auth/login` | `email, password, rememberMe`; 200 with user and session cookies |
| POST | `/api/auth/refresh` | Refresh cookie; 200 with user and rotated cookies |
| POST | `/api/auth/logout` | Session/refresh cookie; idempotent 200, revoked session and cleared cookies |
| GET | `/api/auth/session` | Anonymous-safe `data: { user, canRefresh }`; supports SPA bootstrap |
| GET | `/api/auth/me` | Authenticated current user; 401 otherwise |
| POST | `/api/auth/forgot-password` | `email`; uniform 202 regardless of account existence |
| POST | `/api/auth/reset-password` | `email, token, password, confirmPassword`; 200 and all sessions revoked |
| PUT | `/api/users/profile` | Authenticated `fullName, profileImageUrl` (HTTPS or null); updated user |
| PUT | `/api/users/change-password` | Authenticated `currentPassword, newPassword, confirmPassword`; 200 and all sessions revoked |
| GET | `/api/users/admin/access` | Admin only; 403 for ordinary users; proves server role enforcement |
| GET | `/api/auth/development/reset-link?email=...` | Development + explicitly enabled + loopback only; otherwise 404 |

User data: `id, fullName, email, profileImageUrl, isEmailVerified, isActive, createdAt, updatedAt, roles`. Authentication tokens and password hashes are never included in that DTO.
