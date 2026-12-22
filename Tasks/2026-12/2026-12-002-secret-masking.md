# 2026-12-002 Shared mask helper for sensitive values
- Status: in-progress
- Created: 2026-12-22
- Done: -
- Commit: -

## Goal
Frontend twin of the backend mask rule, plus a check that tells a masked value from a real one.

## Where
src/utils (secrets)

## Reuse check
Search foundation utils first.

## Notes
Same rule as building-blocks 2026-12-005.

Tests written but NOT run: node/pnpm are not available on this machine PATH (2026-12-22). Run pnpm test and pnpm typecheck, then mark done.
