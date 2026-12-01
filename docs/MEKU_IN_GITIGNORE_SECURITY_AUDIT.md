# Git ignore & security audit

**Date:** 2026-12-01

## Files updated

| Path | Change |
|------|--------|
| `/.gitignore` | Expanded: env, secrets, Go binaries, IDE, coverage, tsbuildinfo |
| `/apps/web/.gitignore` | Added Next.js + env + coverage rules |
| `/services/api/.gitignore` | Added Go binaries, coverage, env |

## Secret scan

No production credentials were added to source in this session.  
Staging credentials used earlier for migrations must remain in Render env only—not committed.

## Recommendations

1. Rotate any credential that was ever pasted into chat or logs.
2. Ensure `.env` is never committed (`git status` before push).
3. Prefer Render secret store over local `.env` for shared staging.
