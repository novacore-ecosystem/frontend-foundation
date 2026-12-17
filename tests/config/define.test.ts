import { describe, expect, it } from "vitest";
import { AppConfigError, defineAppConfig } from "../../src/config";
import { defineErrorCatalog } from "../../src/errors";

const minimal = {
    app: { name: "Console" },
    api: { services: { accounts: "/api/accounts" } },
};

describe("defineAppConfig", () => {
    it("fills defaults for a minimal config", () => {
        const config = defineAppConfig(minimal);
        expect(config.app.id).toBe("nova");
        expect(config.auth.loginPath).toBe("/login");
        expect(config.bootstrap.enabled).toBe(false);
        expect(config.theme.mode).toBe("system");
    });

    it("orders message layers: app, app errors, foundation", () => {
        const messages = { vi: { hello: "Chào" } };
        const errors = defineErrorCatalog();
        const config = defineAppConfig({
            ...minimal,
            i18n: { messages, errors },
        });
        expect(config.i18n.layers[0]).toBe(messages);
        expect(config.i18n.layers[1]).toBe(errors.messages);
        expect(config.i18n.layers).toHaveLength(3);
    });

    it("lists every problem at once", () => {
        const define = () =>
            defineAppConfig({
                app: { name: " " },
                api: { services: {} },
                bootstrap: { enabled: true },
            });
        expect(define).toThrow(AppConfigError);
        expect(define).toThrow(
            /app.name[\s\S]*auth.service[\s\S]*bootstrap.service/,
        );
    });

    it("does not validate a disabled module", () => {
        expect(() =>
            defineAppConfig({
                app: { name: "Landing" },
                api: { services: {} },
                auth: { enabled: false },
            }),
        ).not.toThrow();
    });

    it("rejects a default locale the app does not offer", () => {
        expect(() =>
            defineAppConfig({
                ...minimal,
                i18n: { locales: ["vi"], defaultLocale: "en" },
            }),
        ).toThrow(/i18n.defaultLocale/);
    });

    it("requires a hub when realtime is on", () => {
        expect(() =>
            defineAppConfig({ ...minimal, realtime: { enabled: true } }),
        ).toThrow(/realtime.hubs/);
    });
});
