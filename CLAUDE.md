# OpenWolf

@.wolf/OPENWOLF.md

This project uses OpenWolf for context management. Read and follow .wolf/OPENWOLF.md every session. Check .wolf/cerebrum.md before generating code. Check .wolf/anatomy.md before reading files.


# CLAUDE.md

`@novacore-ecosystem/frontend-foundation` is the framework-agnostic layer of the NovaCore frontend. Usage is in `README.md`.

## Rules

- No React, Vue, Angular, Next.js or UI library, at build time or runtime
- Runtime dependencies are `libphonenumber-js`, `axios` and `@microsoft/signalr`; Axios and SignalR types never appear in public exports
- `src/config` stays importable from Edge middleware: nothing in it may reach the transports
- Only contracts shared by every app belong here; DTOs, status enums, permissions and error codes of one service belong to the app that uses them
- Contracts mirror the .NET services: audit the backend source before changing `api`, `auth`, `me`, `notifications`, `bootstrap` or `GlobalErrorCodes`. Never write machine-specific paths
- New texts are added in `en`, `vi` and `zh-CN` together
- One capability per folder under `src/`, tests mirror it under `tests/`; no catch-all `utils.ts`

## Commands

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm format
```
