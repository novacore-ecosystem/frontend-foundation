/** Canonical locale contract for the platform, using BCP 47 language tags */
export const SUPPORTED_LOCALES = ["en", "vi", "zh-CN"] as const;

/**
 * A supported BCP 47 locale tag
 */
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** The platform-wide default/fallback locale */
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleMetadata {
    code: Locale;
    /** English display name, e.g. for use in developer tooling or as a fallback label */
    name: string;
    /** The locale's own native display name, e.g. `"Tiếng Việt"` for `vi` */
    nativeName: string;
    /** Text direction */
    direction: "ltr" | "rtl";
}

/** Metadata for every supported locale, keyed by Locale */
export const LOCALE_METADATA: Record<Locale, LocaleMetadata> = {
    en: {
        code: "en",
        name: "English",
        nativeName: "English",
        direction: "ltr",
    },
    vi: {
        code: "vi",
        name: "Vietnamese",
        nativeName: "Tiếng Việt",
        direction: "ltr",
    },
    "zh-CN": {
        code: "zh-CN",
        name: "Simplified Chinese",
        nativeName: "简体中文",
        direction: "ltr",
    },
};

/**
 * Returns true if `value` is exactly one of the supported locale codes
 */
export function isSupportedLocale(value: string): value is Locale {
    return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Normalizes an arbitrary locale-ish string (varying case
 */
export function normalizeLocale(
    value: string | null | undefined,
): Locale | null {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;

    if (isSupportedLocale(trimmed)) return trimmed;

    const [rawLanguage, rawRegion] = trimmed.split(/[-_]/);
    const language = rawLanguage?.toLowerCase();
    const region = rawRegion?.toUpperCase();

    if (language && region) {
        const candidate = `${language}-${region}`;
        if (isSupportedLocale(candidate)) return candidate;
    }

    if (language === "zh" && !region) return "zh-CN";

    if (language && isSupportedLocale(language)) return language as Locale;

    return null;
}

/**
 * Resolves a requested locale-ish string to a supported Locale
 */
export function resolveLocale(
    requested: string | null | undefined,
    fallback: Locale = DEFAULT_LOCALE): Locale {
    return normalizeLocale(requested) ?? fallback;
}

/**
 * Returns the LocaleMetadata for a known Locale
 */
export function getLocaleMetadata(locale: Locale): LocaleMetadata {
    return LOCALE_METADATA[locale];
}

/**
 * Returns metadata for every supported locale, in SUPPORTED_LOCALES order
 */
export function getSupportedLocales(): readonly LocaleMetadata[] {
    return SUPPORTED_LOCALES.map(code => LOCALE_METADATA[code]);
}
