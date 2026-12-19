export type JsonObject = Record<string, unknown>;

export interface AppBootstrap {
    /** Changes whenever any layer changes */
    version: string;
    /** Language the server used, which may differ from the one asked for */
    language: string;
    /** Merged app and tenant settings */
    settings: JsonObject;
    /** Merged configuration of the requested language */
    configuration: JsonObject;
    /** Merged translation overrides of the requested language */
    dictionary: JsonObject;
}

export const EMPTY_BOOTSTRAP: AppBootstrap = {
    version: "",
    language: "",
    settings: {},
    configuration: {},
    dictionary: {},
};
