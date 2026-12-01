# UI completion report

**Date:** 2026-12-01

## Visual / consistency improvements

- Suppliers and staff list density unified via shared DataTable
- Status badges for active/inactive and membership status
- FilterBar search + select filters on suppliers, staff, inventory movements
- Product catalogue list uses shared table empty/loading patterns

## Design system usage

Extended use of existing `components/ui` primitives rather than new one-off tables.

## Responsive notes

FilterBar stacks on small screens (`flex-col` → `sm:flex-row`). Tables keep horizontal scroll via `table-wrap` / `minWidth`.

## Remaining UI limitations

- Some legacy minified pages (inventory forms, payables) still use dense single-file markup
- Reports still defines a local lightweight `DataTable` helper for metric grids
