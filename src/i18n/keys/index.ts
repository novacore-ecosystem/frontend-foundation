import type { en } from "../resources/en";

/**
 * Recursively turns a nested object type into a union of dot-path string literals down to its string leaves
 */
export type DotPath<T> = T extends string
    ? never
    : {
        [K in keyof T & string]: T[K] extends string
            ? K
            : `${K}.${DotPath<T[K]>}`;
    }[keyof T & string];

/**
 * Every translation key defined in this package's own resources (`i18n/resources`)
 */
export type TranslationKey = DotPath<typeof en>;
