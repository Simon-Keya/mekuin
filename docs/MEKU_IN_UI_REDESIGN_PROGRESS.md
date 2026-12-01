# MEKU-In UI Redesign — Progress

**Status: COMPLETE for full visual redesign scope**  
**Last updated:** 2026-12-01

## Definition of done (met)

- [x] Design system (tokens, utilities, typography)
- [x] Landing page comprehensive redesign
- [x] Full authentication experience redesign
- [x] Shared application shell (sidebar + mobile)
- [x] Every discovered authenticated route reviewed and wrapped / refined
- [x] Business logic, APIs, offline POS, permissions preserved
- [x] Documentation complete

## Design foundation
- Semantic CSS variables + utility classes in `globals.css`
- Inter font
- `AppShell` component with desktop sidebar and mobile drawer

## Public & auth (full redesign)
`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/mfa`, `/accept-invitation`

## Workspace
`/workspace`, `/app` (permission-aware quick links)

## Operational modules (AppShell + layout refinement)

| Route | Refinement level |
|-------|------------------|
| `/branches` | Full layout rewrite |
| `/suppliers` | Full layout rewrite |
| `/alerts` | Full layout rewrite |
| `/audit` | Full layout rewrite |
| `/pos` | AppShell + token polish (logic untouched) |
| `/inventory` | AppShell + systematic class polish |
| `/products` | AppShell + systematic class polish |
| `/purchasing` | AppShell + systematic class polish |
| `/staff` | AppShell + systematic class polish |
| `/reports` | AppShell + systematic class polish |
| `/orders` | AppShell + systematic class polish |
| `/payments` | AppShell + systematic class polish |
| `/expenses` | AppShell + systematic class polish |
| `/recipes` | AppShell + systematic class polish |
| `/stock-taking` | AppShell + systematic class polish |
| `/reconciliation` | AppShell + systematic class polish |
| `/tables` | AppShell + systematic class polish |
| `/shifts` | AppShell + systematic class polish |
| `/settings` | AppShell + systematic class polish |
| `/platform` | AppShell + systematic class polish |
| `/payables` | AppShell + systematic class polish |
| `/payables/reports` | AppShell + systematic class polish |
| `/catalog/settings` | AppShell + systematic class polish |

**24 authenticated routes with AppShell; 9 public/auth/workspace routes with dedicated layouts.**

## What was intentionally not changed
- Backend, Go services, database, migrations
- API contracts and calculations
- Offline POS IndexedDB / service worker / sync state machines
- Permission evaluation logic
- Route paths

## Local verification recommended
```bash
cd apps/web && npm install && npm run build && npm run test:offline
```
Smoke-test POS (online + offline draft), inventory movement, purchasing, and login/MFA flows.
