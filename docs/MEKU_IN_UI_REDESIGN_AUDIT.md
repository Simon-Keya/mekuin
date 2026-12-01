# MEKU-In UI Redesign — Audit

**Date:** 2026-12-01  
**Baseline:** mekuin-main.zip (commit-like 0153f913…)

## Architecture summary

- **Monorepo** with `apps/web` (Next.js 15 App Router + React 19 + Tailwind 4) and `services/api` (Go + Chi + PostgreSQL).
- Frontend has **almost no shared UI components**. Every route is a largely self-contained client page with inline Tailwind.
- Design tokens previously limited to 5 CSS variables in `globals.css` and Arial.
- Lucide React is already a dependency; suitable for icons.
- No existing design system, Storybook, or component library beyond ad-hoc classes.
- Offline POS logic is complex and lives in page + `lib/offline-pos*.ts`. Must not be altered for visual reasons.

## Route inventory (confirmed from source)

### Public / Auth
| Route | File | Notes |
|-------|------|-------|
| `/` | `app/page.tsx` | Landing |
| `/login` | `app/login/page.tsx` | + Google sign-in |
| `/register` | `app/register/page.tsx` | |
| `/verify-email` | `app/verify-email/page.tsx` | |
| `/forgot-password` | `app/forgot-password/page.tsx` | |
| `/reset-password` | `app/reset-password/page.tsx` | |
| `/mfa` | `app/mfa/page.tsx` | |
| `/accept-invitation` | `app/accept-invitation/page.tsx` | |
| offline-register | `app/offline-register.tsx` | SW registration, not a page route |

### Authenticated / Workspace
| Route | File |
|-------|------|
| `/app` | `app/app/page.tsx` |
| `/workspace` | `app/workspace/page.tsx` |
| `/platform` | `app/platform/page.tsx` |
| `/branches` | `app/branches/page.tsx` |
| `/staff` | `app/staff/page.tsx` |
| `/settings` | `app/settings/page.tsx` |
| `/alerts` | `app/alerts/page.tsx` |
| `/audit` | `app/audit/page.tsx` |
| `/shifts` | `app/shifts/page.tsx` |
| `/tables` | `app/tables/page.tsx` |
| `/pos` | `app/pos/page.tsx` |
| `/orders` | `app/orders/page.tsx` |
| `/payments` | `app/payments/page.tsx` |
| `/expenses` | `app/expenses/page.tsx` |
| `/products` | `app/products/page.tsx` |
| `/catalog/settings` | `app/catalog/settings/page.tsx` |
| `/inventory` | `app/inventory/page.tsx` |
| `/recipes` | `app/recipes/page.tsx` |
| `/purchasing` | `app/purchasing/page.tsx` |
| `/suppliers` | `app/suppliers/page.tsx` |
| `/payables` | `app/payables/page.tsx` |
| `/payables/reports` | `app/payables/reports/page.tsx` |
| `/stock-taking` | `app/stock-taking/page.tsx` |
| `/reconciliation` | `app/reconciliation/page.tsx` |
| `/reports` | `app/reports/page.tsx` |

**Total page routes:** ~33 + offline helper.

## Existing design weaknesses

1. Extremely sparse visual identity — limited colour, no typography scale, Arial.
2. Inconsistent spacing, radius and button styles across pages.
3. No shared navigation shell; each authenticated page reinvents links.
4. Landing page is functional but thin (hero + 4 cards + footer).
5. Forms use basic inputs with little hierarchy or password visibility control.
6. Tables and dense operational screens lack density tuning and status badges.
7. No empty / loading / error visual language beyond plain text.
8. Illustrative dashboard numbers on landing were present (now neutralised).

## Shared components / patterns found

- `GoogleSignIn` component under login.
- Offline registration helper.
- Heavy use of `stone-*` and hardcoded `#e9a23b` / `#171717`.
- Permission-gated links inside `/app` and other pages.

## Implementation priorities

1. Design tokens + global CSS utilities (done).
2. Landing page full redesign (done).
3. Auth screens polish while preserving exact fetch/redirect logic (login done).
4. Introduce minimal shared components only where they reduce duplication without touching business logic.
5. Progressive visual pass on high-traffic operational pages (POS, inventory, purchasing, staff, reports) — careful class-level improvements only.
6. Document remaining work honestly.

## Constraints respected

- No backend / API / schema / calculation changes.
- No replacement of real data with mocks.
- Offline POS contracts and IndexedDB behaviour left intact.
- Existing route paths preserved.
