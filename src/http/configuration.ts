import type { HttpError } from "./error";
import type { HttpInterceptor } from "./interceptor";
import type { HttpMethod } from "./types";
import type { TokenProvider } from "./token-provider";

export const DEFAULT_HTTP_TIMEOUT_MS = 30_000;

/**
 * Retry configuration for transient failures
 */
export interface RetryOptions {
    enabled?: boolean;
    /** Total attempts including the first, e.g. `3` = 1 try + 2 retries */
    attempts?: number;
    /** Fixed delay, or a function of the zero-based attempt number, in milliseconds */
    delayMs?: number | ((attempt: number) => number);
    /** Methods eligible for retry */
    methods?: readonly HttpMethod[];
    /** Overrides the default retryable-error check (network/timeout errors and 5xx responses) */
    shouldRetry?: (error: HttpError, attempt: number) => boolean;
}

export const DEFAULT_RETRY_ATTEMPTS = 3;

export const DEFAULT_RETRYABLE_METHODS: readonly HttpMethod[] = [
    "GET",
    "HEAD",
    "OPTIONS",
];

/**
 * Global configuration for a single HttpClient instance
 */
export interface HttpClientOptions {
    baseUrl?: string;
    /** Default request timeout in milliseconds */
    timeout?: number;
    headers?: Record<string, string>;
    /** Sends cookies/credentials on cross-origin requests */
    withCredentials?: boolean;
    /** Supplies the `Authorization: Bearer <token>` header, and handles 401 recovery via `refreshAccessToken` */
    tokenProvider?: TokenProvider;
    retry?: RetryOptions;
    interceptors?: HttpInterceptor[];
}
