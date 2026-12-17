import type { TranslationDictionary, TranslationSources } from "./types";

/**
 * Reads a key from a dictionary that is flat, nested or a mix of both.
 */
export function lookupTranslationKey(
    dict: TranslationDictionary | undefined,
    key: string): string | undefined {
    if (!dict) return undefined;

    const direct = dict[key];
    if (typeof direct === "string") return direct;

    const segments = key.split(".");
    let current: TranslationDictionary | string | undefined = dict;
    for (const segment of segments) {
        if (typeof current !== "object" || current === null) return undefined;
        current = current[segment];
    }
    return typeof current === "string" ? current : undefined;
}

export interface ResolveTranslationResult {
    /** Found text, or the key itself */
    value: string;
    /** Whether any source had the key */
    found: boolean;
}

/**
 * Resolves a key: overrides, then each layer in the locale, then each layer in the fallback locale.
 */
export function resolveTranslation(
    key: string,
    sources: TranslationSources,
    locale: string,
    fallbackLocale?: string): ResolveTranslationResult {
    const layers = sources.layers ?? [];
    const locales =
        fallbackLocale && fallbackLocale !== locale
            ? [locale, fallbackLocale]
            : [locale];

    const dictionaries = [
        sources.overrides,
        ...locales.flatMap(tag => layers.map(layer => layer[tag])),
    ];
    for (const dict of dictionaries) {
        const value = lookupTranslationKey(dict, key);
        if (value !== undefined) return { value, found: true };
    }

    return { value: key, found: false };
}
