# 2026-12-001 SSO: shared access token claims reader
- Status: open
- Created: 2026-12-20
- Done: -
- Commit: -

## Goal
One framework-agnostic helper that reads the account service token (id, name, email, permissions, tenant, scope host or tenant) with the real claim names.

## Where
frontend-foundation (auth module), then adopt in the apps.

## Reuse check
Every app has its own copy of userFromToken; none in the foundation.

## Notes
Direction: local-docs/platform/auth-consolidation.md. Release the package before apps adopt it; until then apps keep the tolerant local parser.
