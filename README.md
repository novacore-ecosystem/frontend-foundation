# @novacore-ecosystem/frontend-foundation

The framework-agnostic layer of the NovaCore frontend: app config, contracts of the shared backend services, translation, bootstrap, errors, HTTP and realtime clients, formatting utilities. No React, no Next.js, no UI.

Next.js apps use it together with `@novacore/frontend-next` (sessions, provider, hooks) and, optionally, `@novacore/frontend-next-shadcn` (UI).

## Install

The package is published to GitHub Packages. In the consuming repo add `.npmrc`:

```
@novacore-ecosystem:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` is a personal access token with `read:packages` (in CI, `GITHUB_TOKEN` with `packages: read`). Then:

```bash
pnpm add @novacore-ecosystem/frontend-foundation
```

## Release

Bump `version` in `package.json`, update `CHANGELOG.md`, then push a matching tag. The `Publish` workflow checks the tag against the version and publishes.

```bash
git tag v0.2.0 && git push origin v0.2.0
```

## App config

Everything an app customizes is declared once:

```ts
// nova.config.ts
import { defineAppConfig } from "@novacore-ecosystem/frontend-foundation/config";
import { messages } from "./i18n/messages";

export const config = defineAppConfig({
    app: { name: "Shop", id: "shop" },
    api: {
        services: {
            accounts: "/api/accounts",
            tenancy: "/api/tenancy",
            notifications: "/api/notifications",
        },
    },
    auth: { loginPath: "/login", publicPaths: ["/register"] },
    bootstrap: { enabled: true },
    i18n: { locales: ["vi", "en"], defaultLocale: "vi", messages },
    theme: { mode: "system", color: "violet" },
    features: { exports: true },
});
```

Invalid config throws `AppConfigError` listing every problem. A disabled module (`auth`, `bootstrap`, `realtime`) is not validated and does nothing.

Import from the `/config` entry in files that reach Next.js middleware: it does not pull in Axios or SignalR.

## Modules

| Import | Contents |
|---|---|
| `defineAppConfig` | App config, defaults, validation |
| `createBootstrapLoader` | Settings, configuration and text overrides of a tenant app, cached with ETag |
| `createTranslator` | Layered translation by key |
| `defineErrorCatalog`, `GlobalErrorCodes`, `translateError` | Error codes and their texts |
| `AuthEndpoints`, `MeEndpoints`, `NotificationEndpoints`, `NotificationHub` | Contracts shared by every app |
| `hasPermission`, `hasAnyPermission`, `hasAllPermissions` | Permission checks |
| `@novacore-ecosystem/frontend-foundation/http` | Typed HTTP client |
| `@novacore-ecosystem/frontend-foundation/realtime` | Typed hub client |
| date, number, currency, phone, string, validation | Utilities |

## Translation order

`t(key)` takes the first hit of:

1. Overrides from bootstrap
2. Messages of the app
3. Texts of the app's error catalog
4. Messages of UI packages
5. Texts shipped by this package

Each step is tried in the active locale and then in the fallback locale. Placeholders are written `{{name}}`.

## Error codes

This package owns only the codes every service shares. An app extends them in one file and gets constants for both:

```ts
// errors.ts
import { defineErrorCatalog } from "@novacore-ecosystem/frontend-foundation";

export const errors = defineErrorCatalog({
    codes: {
        OrderLocked: {
            code: "ORD-0042",
            messages: {
                en: "This order is locked while it is being packed",
                vi: "Đơn hàng đang được đóng gói nên tạm khoá",
            },
        },
    },
    override: {
        Unauthorized: { vi: "Bạn cần đăng nhập lại để tiếp tục" },
    },
});

errors.codes.OrderLocked; // app code
errors.codes.Unauthorized; // shared code
errors.is(error, "OrderLocked"); // branch on a code
```

- `codes` adds the codes of the services this app calls, each with its texts
- `override` rewords a shared code in the voice of the app
- Pass the catalog as `i18n.errors` in `defineAppConfig`; a bootstrap dictionary can still override any text per tenant

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm format
```

## Tasks
Open and done work is tracked in `Tasks/README.md`.
