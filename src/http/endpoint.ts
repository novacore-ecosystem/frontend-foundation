import type { HttpMethod } from "./types";

/**
 * A typed HTTP call declared once and reused everywhere
 */
export interface EndpointDefinition<TRequest = void, TResponse = unknown> {
    readonly method: HttpMethod;
    readonly path: string;
    readonly __request?: TRequest;
    readonly __response?: TResponse;
}

/**
 * Declares an EndpointDefinition
 */
export function endpoint<TRequest = void, TResponse = unknown>(config: {
    method: HttpMethod;
    path: string;
}): EndpointDefinition<TRequest, TResponse> {
    return { method: config.method, path: config.path };
}

/**
 * Substitutes `:name` tokens in `path` with matching keys from `request`
 */
export function resolveEndpointPath(
    path: string,
    request: Record<string, unknown> | undefined): { path: string; remaining: Record<string, unknown> } {
    const remaining: Record<string, unknown> = { ...request };

    const resolvedPath = path.replace(
        /:([a-zA-Z0-9_]+)/g,
        (token, key: string) => {
            if (!(key in remaining)) return token;
            const value = remaining[key];
            delete remaining[key];
            return encodeURIComponent(String(value));
        });

    return { path: resolvedPath, remaining };
}
