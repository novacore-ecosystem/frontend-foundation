# 2026-12-002 Shared mask helper for sensitive values
- Status: done
- Created: 2026-12-22
- Done: 2026-12-22
- Commit: 4bb6eba, 928eaed

## Goal
Frontend twin of the backend mask rule, plus a check that tells a masked value from a real one.

## Where
src/utils (secrets)

## Reuse check
Search foundation utils first.

## Notes
Same rule as building-blocks 2026-12-005.


Verified in WSL in an isolated vitest project (6 tests pass, strict tsc ok). The package full suite was not run: its node_modules were installed on Windows (missing the linux rollup binary), reinstalling there was left to the owner.
