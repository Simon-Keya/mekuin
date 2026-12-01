# DataTable & FilterBar migration

**Date:** 2026-12-01

## Shared components (existing)

- `apps/web/src/components/ui/DataTable.tsx` — typed columns, loading skeleton, empty state, sticky header
- `apps/web/src/components/ui/FilterBar.tsx` — search + filter slots + actions

## Pages migrated this session

| Page | Path | Preserved behaviour |
|------|------|---------------------|
| Suppliers | `/suppliers` | CRUD, deactivate, search, active/inactive filter |
| Staff | `/staff` | Invite, role change, branch assignment, PIN, profile |
| Inventory movements | `/inventory` (history section) | Type badge, qty colour, search + type filter |
| Products | `/products` | Existing search/kind filters; deactivate action |

## API logic

No endpoint paths, payloads, or permission assumptions were changed. Client-side filtering is additive.

## Not migrated (specialised UI)

| Screen | Reason |
|--------|--------|
| POS | Operational workspace, not a list |
| Reports charts / mixed metrics | Hybrid metrics + local DataTable helper |
| Payables match workflow | Multi-step review, not a flat list |
| Stock-taking count entry | Interactive count grid |
| Reconciliation | Variance workflow layout |

## Candidates for a follow-up pass

- Alerts, audit ledger, orders, payments, purchasing order list, expenses, branches — list-shaped; migrate when capacity allows.
