import type { ErrorCatalog } from "../errors/catalog";
import type { TranslationBundle } from "../i18n/types";

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeOptions {
    /** Name of a preset known to the UI package */
    preset?: string;
    /** Mode used until the user picks one */
    mode?: ThemeMode;
    /** Base neutral palette */
    base?: string;
    /** Accent color name */
    color?: string;
    /** Visual style name */
    style?: string;
    /** Corner radius name */
    radius?: string;
    /** Token overrides per mode */
    tokens?: {
        light?: Record<string, string>;
        dark?: Record<string, string>;
    };
}

export interface AppConfigInput {
    app: {
        /** Display name of the app */
        name: string;
        /** Prefix of cookies owned by the app */
        id?: string;
    };
    api: {
        /** Gateway path prefix of each backend service the app calls */
        services: Record<string, string>;
        /** Milliseconds before an API call is abandoned */
        timeoutMs?: number;
    };
    auth?: {
        /** Turns sessions on */
        enabled?: boolean;
        /** Key in `api.services` of the service that signs users in */
        service?: string;
        /** Path of the current-user endpoint; null reads the user from the token */
        mePath?: string | null;
        /** Page guests are sent to */
        loginPath?: string;
        /** Page users land on after signing in */
        afterLoginPath?: string;
        /** Paths open to guests */
        publicPaths?: readonly string[];
    };
    bootstrap?: {
        /** Turns remote overrides on */
        enabled?: boolean;
        /** Key in `api.services` of the service that serves bootstrap */
        service?: string;
        /** Seconds a loaded document is served before revalidation */
        revalidateSeconds?: number;
    };
    i18n?: {
        /** Locales the app offers */
        locales?: readonly string[];
        /** Locale used when nothing else matches */
        defaultLocale?: string;
        /** Texts of the app */
        messages?: TranslationBundle;
        /** Error codes and texts of the app */
        errors?: Pick<ErrorCatalog, "messages">;
    };
    theme?: ThemeOptions;
    realtime?: {
        /** Turns live connections on */
        enabled?: boolean;
        /** Public URL of each hub */
        hubs?: Record<string, string>;
    };
    /** Feature flags of the app */
    features?: Record<string, boolean>;
}

export interface AppConfig {
    app: { name: string; id: string };
    api: { services: Record<string, string>; timeoutMs: number };
    auth: {
        enabled: boolean;
        service: string;
        mePath: string | null;
        loginPath: string;
        afterLoginPath: string;
        publicPaths: readonly string[];
    };
    bootstrap: {
        enabled: boolean;
        service: string;
        revalidateSeconds: number;
    };
    i18n: {
        locales: readonly string[];
        defaultLocale: string;
        layers: readonly TranslationBundle[];
    };
    theme: ThemeOptions & { mode: ThemeMode };
    realtime: { enabled: boolean; hubs: Record<string, string> };
    features: Record<string, boolean>;
}
