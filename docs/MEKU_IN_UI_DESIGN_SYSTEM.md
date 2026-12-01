# MEKU-In UI Design System

## Brand identity

- **Name:** MEKU-In (MEKU SOLUTIONS)
- **Primary accent:** Amber `#e9a23b` — hospitality warmth without looking like a food-delivery app
- **Ink / primary action:** Near-black `#171717`
- **Paper background:** Warm off-white `#f7f6f3`
- **Tone:** Professional, operational, calm. Not playful, not generic SaaS purple.

## Colour tokens (CSS variables)

| Token | Value | Role |
|-------|-------|------|
| `--brand-amber` | #e9a23b | Primary accent, CTAs, active indicators |
| `--brand-amber-hover` | #d9912e | Hover on amber |
| `--brand-amber-soft` | #fef6e7 | Soft backgrounds / badges |
| `--brand-ink` | #171717 | Primary buttons, headings |
| `--bg-paper` | #f7f6f3 | Page background |
| `--bg-elevated` | #ffffff | Cards, panels |
| `--bg-sidebar` | #1c1917 | Future dark sidebar |
| `--text-primary` | #171717 | Body / titles |
| `--text-secondary` | #57534e | Supporting copy |
| `--text-muted` | #78716c | Labels, meta |
| `--border-default` | #e7e5e4 | Cards, dividers |
| `--success` / `--warning` / `--error` / `--info` | semantic greens/ambers/reds/blues | Status |

All interactive focus rings use amber with soft opacity.

## Typography

- **Font:** Inter (loaded via Google Fonts) with system fallbacks.
- **Scale:** Page titles ~1.5–2rem, section ~1.125–1.25rem, body 0.875–1rem, labels 0.8125rem, badges 0.6875rem uppercase.
- Financial / quantity values use `tabular-nums` and slightly tighter tracking.

## Spacing & layout

- Container max-width 1280px with responsive horizontal padding.
- Consistent card radius (`--radius-xl` = 16px), button radius 8px.
- Page headers have clear title + optional subtitle separation.

## Component classes (globals.css)

- `.btn` + variants: `btn-primary`, `btn-accent`, `btn-secondary`, `btn-ghost`, sizes `btn-sm` / `btn-lg`
- `.field`, `.label`, `.helper`, `.error-text`
- `.card`, `.card-elevated`
- `.badge` + `badge-success|warning|error|info|neutral|amber`
- `.table-wrap`, `.table`
- `.page-header`, `.page-title`, `.page-subtitle`
- `.metric`, `.metric-label`, `.metric-value`
- `.empty-state`
- `.nav-item` (for future shell)
- `.auth-card`, `.landing-nav`

## Interaction standards

- Buttons and fields have 150ms transitions on colour/border only.
- Focus-visible outline in brand amber.
- `prefers-reduced-motion` respected globally.
- No decorative perpetual animation.
- Operational actions (POS checkout) must remain immediate — no artificial delays.

## Responsive rules

- Mobile-first padding.
- Landing and auth: stack cleanly below 640px.
- Tables: horizontal scroll inside `.table-wrap` on small screens.
- Touch targets ≥ 40px where primary actions appear.

## Icon system

- Prefer **Lucide React** (already in package.json).
- Use consistently for navigation, status and actions.
- Avoid emoji as UI icons.

## What we deliberately avoid

- Gradients on operational surfaces
- Glassmorphism
- Decorative floating orbs / random circles
- Fake metrics
- Overly large marketing headings inside the authenticated app
- Different button styles on every page

---

## Advanced component patterns (`src/components/ui`)

Composable primitives for operational screens. Prefer these over one-off markup.

| Component | Purpose |
|-----------|---------|
| `Button` | Variants: primary, accent, secondary, ghost, danger. Sizes sm/md/lg. `loading` state. |
| `Input` / `TextArea` / `FieldShell` | Labelled controls with helper + error text and `aria-invalid`. |
| `Badge` / `StatusBadge` | Semantic status chips; `StatusBadge` maps common status strings to tones. |
| `Dialog` / `ConfirmDialog` | Accessible modal (focus trap, Escape, backdrop). Confirm for irreversible actions. |
| `ToastProvider` / `useToast` | Lightweight success/error toasts. Mounted in root layout. |
| `Skeleton` / `SkeletonRows` / `SkeletonMetrics` | Loading placeholders matching real layout density. |
| `EmptyState` | Title, description, optional icon and action. |
| `DataTable` | Typed columns, sticky header, loading + empty states. |
| `SegmentedControl` | Compact status/view filters with optional counts. |
| `MetricCard` / `MetricGrid` | KPI tiles with optional tone. |
| `FilterBar` | Search + filters + actions toolbar. |

### Usage notes

- Import from `@/components/ui` or relative `../../components/ui`.
- `useToast()` is safe when the provider is missing (no-ops) so gradual adoption does not crash pages.
- `ConfirmDialog` should replace browser `confirm()` for deactivate / irreversible flows.
- Do not put business logic inside these components — keep them presentational.

### Example

```tsx
import { Button, ConfirmDialog, useToast, StatusBadge, DataTable } from "../../components/ui";

const toast = useToast();
// toast.success("Saved");
// <StatusBadge status="active" />
// <ConfirmDialog open={...} onConfirm={...} danger title="Deactivate?" />
```
