/** The HTTP methods this client supports */
export const HttpMethods = {
    Get: "GET",
    Post: "POST",
    Put: "PUT",
    Patch: "PATCH",
    Delete: "DELETE",
    Head: "HEAD",
    Options: "OPTIONS",
} as const satisfies Record<string, string>;

export type HttpMethod = (typeof HttpMethods)[keyof typeof HttpMethods];

/**
 * A single query-parameter value
 */
export type HttpQueryValue =
    | string
    | number
    | boolean
    | null
    | undefined
    | ReadonlyArray<string | number | boolean>;

/**
 * A single, transport-agnostic HTTP request
 */
export interface HttpRequest<TBody = unknown> {
    method: HttpMethod;
    /** Request path, relative to the client's configured `baseUrl` */
    path: string;
    query?: Record<string, HttpQueryValue>;
    headers?: Record<string, string>;
    body?: TBody;
    /** Overrides the client's configured default timeout, in milliseconds */
    timeout?: number;
    /** Standard platform cancellation primitive */
    signal?: AbortSignal;
}

/**
 * A single, transport-agnostic HTTP response
 */
export interface HttpResponse<T = unknown> {
    data: T;
    status: number;
    headers: Record<string, string>;
}

/**
 * Per-request overrides accepted by the convenience methods (`get`, `post`, ...) and `execute`
 */
export interface HttpRequestOptions {
    query?: Record<string, HttpQueryValue>;
    headers?: Record<string, string>;
    timeout?: number;
    signal?: AbortSignal;
}
