export interface TranslationDictionary {
    [key: string]: string | TranslationDictionary;
}

/**
 * Dictionaries keyed by locale tag.
 */
export interface TranslationBundle {
    [locale: string]: TranslationDictionary;
}

/**
 * Where a translator looks up a key.
 */
export interface TranslationSources {
    /** Runtime overrides for the active locale, checked before every layer */
    overrides?: TranslationDictionary;
    /** Message bundles from the highest priority to the lowest */
    layers?: readonly TranslationBundle[];
}

export type InterpolationValues = Record<string, string | number>;

export type MissingKeyStrategy =
    "key" | "empty" | ((key: string, locale: string) => string);

export interface InterpolationOptions {
    /** Opening delimiter of a placeholder */
    prefix?: string;
    /** Closing delimiter of a placeholder */
    suffix?: string;
}

export interface CreateTranslatorOptions {
    /** Active locale */
    locale: string;
    /** Locale retried when no layer has the key for the active one */
    fallbackLocale?: string;
    /** Result for a key that no source has */
    onMissingKey?: MissingKeyStrategy;
    /** Throws on a missing key */
    strict?: boolean;
    /** Placeholder delimiters */
    interpolation?: InterpolationOptions;
}

export interface TranslateCallOptions {
    /** Locale of this call only */
    locale?: string;
}

export type Translator = (
    key: string,
    values?: InterpolationValues,
    callOptions?: TranslateCallOptions) => string;
