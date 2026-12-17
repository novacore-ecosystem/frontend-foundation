import type { TranslationBundle } from "../i18n/types";
import { GlobalErrorCodes, type GlobalErrorName } from "./codes";
import { getErrorCode } from "./translate";

/** Text of one error keyed by locale */
export type ErrorMessages = Readonly<Record<string, string>>;

export interface ErrorCodeDefinition {
    /** Code as the backend sends it */
    code: string;
    /** Text per locale */
    messages: ErrorMessages;
}

type AppCodes = Record<string, ErrorCodeDefinition> & {
    [K in GlobalErrorName]?: never;
};

export interface ErrorCatalogInput<T extends AppCodes> {
    /** Codes owned by the services this app calls */
    codes?: T;
    /** This app's own wording for global codes */
    override?: Partial<Record<GlobalErrorName, ErrorMessages>>;
}

type CodesOf<T extends AppCodes> = typeof GlobalErrorCodes & {
    readonly [K in keyof T]: T[K]["code"];
};

export interface ErrorCatalog<T extends AppCodes = AppCodes> {
    /** Global and app codes by name */
    readonly codes: CodesOf<T>;
    /** Texts of the catalog, usable as a translation layer */
    readonly messages: TranslationBundle;
    /** Whether an error carries the code of the given name */
    is(error: unknown, name: keyof CodesOf<T>): boolean;
}

/**
 * Builds the error codes of an app on top of the global ones.
 *
 * @remarks
 * Throws on a code value used twice, so two services cannot silently share one text.
 */
export function defineErrorCatalog<const T extends AppCodes>(
    input: ErrorCatalogInput<T> = {},
): ErrorCatalog<T> {
    const codes: Record<string, string> = { ...GlobalErrorCodes };
    const messages: TranslationBundle = {};
    const owners = new Map<string, string>(
        Object.entries(GlobalErrorCodes).map(([name, code]) => [code, name]),
    );

    const add = (code: string, texts: ErrorMessages) => {
        for (const [locale, text] of Object.entries(texts)) {
            const dictionary = (messages[locale] ??= {});
            dictionary[`errors.${code}`] = text;
        }
    };

    // App codes
    const definitions = Object.entries(input.codes ?? {}) as [
        string,
        ErrorCodeDefinition,
    ][];
    for (const [name, definition] of definitions) {
        if (name in GlobalErrorCodes)
            throw new Error(
                `Error name "${name}" is global. Use "override" to change its text.`,
            );

        const owner = owners.get(definition.code);
        if (owner)
            throw new Error(
                `Error code "${definition.code}" is declared by both "${owner}" and "${name}".`,
            );

        owners.set(definition.code, name);
        codes[name] = definition.code;
        add(definition.code, definition.messages);
    }

    // Global wording
    const overrides = Object.entries(input.override ?? {}) as [
        GlobalErrorName,
        ErrorMessages,
    ][];
    for (const [name, texts] of overrides) add(GlobalErrorCodes[name], texts);

    return {
        codes: codes as CodesOf<T>,
        messages,
        is: (error, name) => {
            const code = getErrorCode(error);
            return code !== undefined && code === codes[name as string];
        },
    };
}
