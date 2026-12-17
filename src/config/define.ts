import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "../i18n/locale";
import { TRANSLATION_RESOURCES } from "../i18n/resources";
import type { AppConfig, AppConfigInput } from "./types";
import { validateAppConfig } from "./validate";

export class AppConfigError extends Error {
    constructor(readonly problems: readonly string[]) {
        super(`Invalid app config:\n${problems.map(x => `- ${x}`).join("\n")}`);
        this.name = "AppConfigError";
    }
}

/**
 * Applies defaults to an app config and validates it
 */
export function defineAppConfig(input: AppConfigInput): AppConfig {
    const messages = input.i18n?.messages ?? {};
    const errors = input.i18n?.errors?.messages ?? {};
    const config: AppConfig = {
        app: {
            name: input.app.name,
            id: input.app.id ?? "nova",
        },
        api: {
            services: input.api.services,
            timeoutMs: input.api.timeoutMs ?? 15_000,
        },
        auth: {
            enabled: input.auth?.enabled ?? true,
            service: input.auth?.service ?? "accounts",
            mePath:
                input.auth?.mePath === undefined ? "/me" : input.auth.mePath,
            loginPath: input.auth?.loginPath ?? "/login",
            afterLoginPath: input.auth?.afterLoginPath ?? "/",
            publicPaths: input.auth?.publicPaths ?? [],
        },
        bootstrap: {
            enabled: input.bootstrap?.enabled ?? false,
            service: input.bootstrap?.service ?? "tenancy",
            revalidateSeconds: input.bootstrap?.revalidateSeconds ?? 60,
        },
        i18n: {
            locales: input.i18n?.locales ?? SUPPORTED_LOCALES,
            defaultLocale: input.i18n?.defaultLocale ?? DEFAULT_LOCALE,
            layers: [messages, errors, TRANSLATION_RESOURCES],
        },
        theme: {
            ...input.theme,
            mode: input.theme?.mode ?? "system",
        },
        realtime: {
            enabled: input.realtime?.enabled ?? false,
            hubs: input.realtime?.hubs ?? {},
        },
        features: input.features ?? {},
    };

    const problems = validateAppConfig(config);
    if (problems.length > 0) throw new AppConfigError(problems);
    return config;
}
