import type { AppConfig } from "./types";

/**
 * Lists what is wrong with a config; disabled modules are not checked
 */
export function validateAppConfig(config: AppConfig): string[] {
    return [
        ...checkApp(config),
        ...checkAuth(config),
        ...checkBootstrap(config),
        ...checkI18n(config),
        ...checkRealtime(config),
    ];
}

function checkApp(config: AppConfig): string[] {
    const problems: string[] = [];
    if (!config.app.name.trim()) problems.push("app.name: set a name");
    if (!/^[a-z0-9_-]+$/i.test(config.app.id))
        problems.push("app.id: use only letters, digits, '-' and '_'");

    const services = Object.entries(config.api.services);
    for (const [name, prefix] of services) {
        const isPrefix = prefix.startsWith("/") && !prefix.includes("..");
        if (!isPrefix)
            problems.push(
                `api.services.${name}: use a path such as "/api/${name}"`,
            );
    }
    return problems;
}

function checkAuth(config: AppConfig): string[] {
    const { auth } = config;
    if (!auth.enabled) return [];

    const problems: string[] = [];
    if (!(auth.service in config.api.services))
        problems.push(
            `auth.service: add "${auth.service}" to api.services or set auth.enabled to false`,
        );
    if (!auth.loginPath.startsWith("/"))
        problems.push("auth.loginPath: start the path with '/'");
    if (!auth.afterLoginPath.startsWith("/"))
        problems.push("auth.afterLoginPath: start the path with '/'");
    return problems;
}

function checkBootstrap(config: AppConfig): string[] {
    const { bootstrap } = config;
    if (!bootstrap.enabled) return [];

    const problems: string[] = [];
    if (!(bootstrap.service in config.api.services))
        problems.push(
            `bootstrap.service: add "${bootstrap.service}" to api.services or set bootstrap.enabled to false`,
        );
    if (!(bootstrap.revalidateSeconds >= 0))
        problems.push(
            "bootstrap.revalidateSeconds: use 0 or a positive number",
        );
    return problems;
}

function checkI18n(config: AppConfig): string[] {
    const { locales, defaultLocale } = config.i18n;
    if (locales.length === 0) return ["i18n.locales: list at least one locale"];
    if (!locales.includes(defaultLocale))
        return [
            `i18n.defaultLocale: "${defaultLocale}" is not in i18n.locales`,
        ];
    return [];
}

function checkRealtime(config: AppConfig): string[] {
    const { realtime } = config;
    if (!realtime.enabled || Object.keys(realtime.hubs).length > 0) return [];
    return [
        "realtime.hubs: add at least one hub URL or set realtime.enabled to false",
    ];
}
