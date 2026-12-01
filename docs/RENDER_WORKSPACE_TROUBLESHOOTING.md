# Workspace creation troubleshooting (Render)

## Simulated against production (2026-12-01)

| Probe | Result |
|-------|--------|
| `GET https://mekuin.onrender.com/register` | 200 (UI up) |
| `GET https://mekuin-api.onrender.com/health/live` | `{"status":"ok"}` |
| `GET https://mekuin-api.onrender.com/health/ready` | `{"status":"ready"}` (DB reachable) |
| `POST /api/v1/auth/register` without `Origin` | **403** `origin_not_allowed` |
| `POST` with `Origin: http://localhost:3000` | **403** `origin_not_allowed` |
| `POST` with `Origin: https://mekuin.onrender.com` | Account **created**, then email step failed → historically **503** `account_created_email_delivery_unavailable` |

Conclusion: API and DB work. Workspace rows are committed. The failure you see is almost always **email verification delivery** (SMTP / JWT_SECRET), not form validation.

## Required Render env

### Web service (`mekuin` / frontend)

Build-time only (must rebuild image if changed):

- `NEXT_PUBLIC_API_BASE_URL=https://mekuin-api.onrender.com`

### API service (`mekuin-api`)

- `DATABASE_URL` → runtime role **`mekuin_app`** (not migration owner), `?sslmode=require`
- `WEB_ORIGIN=https://mekuin.onrender.com` (exact scheme + host, no trailing slash)
- `SESSION_COOKIE_SECURE=true`
- `JWT_SECRET` → **at least 32 characters**
- `AUTH_ENCRYPTION_KEY` → at least 32 characters
- `APP_BASE_URL=https://mekuin.onrender.com`
- SMTP (required for real verification emails):
  - `SMTP_HOST`
  - `SMTP_PORT` (usually `587`)
  - `SMTP_FROM`
  - `SMTP_USERNAME` / `SMTP_PASSWORD`

### Staging-only bootstrap

If SMTP is not ready:

- `MEKUIN_LOG_EMAIL_CODES=true` on the API service  
  Verification codes are printed in **API logs** when delivery fails.  
  **Turn this off in production.**

## Why you saw “no logs”

1. **Wrong API URL in the browser** (old web image still pointing at localhost) → request never hits Render API → empty API logs.  
2. **403 origin_not_allowed** → request hits API but is rejected before register body is processed; check API logs for 403s.  
3. **503 email delivery** → register **did** run; workspace exists; email path failed. Check API logs for `registration email delivery unavailable` or `email_delivery_not_configured` / `JWT_SECRET must contain…`.

## What to do next

1. Confirm API env: `WEB_ORIGIN`, `JWT_SECRET` (≥32), SMTP vars.  
2. Redeploy API with this fix (201 + email_delivery status).  
3. Redeploy web with updated register/verify-email UX.  
4. Create workspace again → you should land on **Verify email**.  
5. Either read the code from API logs (`MEKUIN_LOG_EMAIL_CODES=true`) or complete SMTP and use **Resend code**.
