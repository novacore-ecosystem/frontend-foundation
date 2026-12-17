export type JsonObject = Record<string, unknown>;

export interface AppBootstrap {
    /** Changes whenever any layer changes; not unique across languages */
    version: string;
    /** Merged app and tenant settings */
    settings: JsonObject;
    /** Merged configuration of the requested language */
    configuration: JsonObject;
    /** Merged translation overrides of the requested language */
    dictionary: JsonObject;
}

export const EMPTY_BOOTSTRAP: AppBootstrap = {
    version: "",
    settings: {},
    configuration: {},
    dictionary: {},
};
