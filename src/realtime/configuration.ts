import type { TokenProvider } from "../http/token-provider";

export const DEFAULT_RECONNECT_DELAYS_MS: readonly number[] = [
    0, 2000, 5000, 10_000, 30_000,
];

/**
 * Automatic-reconnect behavior
 */
export interface ReconnectOptions {
    /** Defaults to `true` */
    enabled?: boolean;
    /** Delay before each successive reconnect attempt, in milliseconds */
    retryDelaysMs?: number[];
}

/**
 * Configuration for a single RealtimeClient
 */
export interface RealtimeClientOptions {
    hubUrl: string;
    tokenProvider?: TokenProvider;
    reconnect?: ReconnectOptions;
    /** Extra headers sent during the connection handshake (Node/non-browser environments only */
    headers?: Record<string, string>;
    /** Server-side keep-alive timeout, in milliseconds */
    timeoutMs?: number;
    /** Send the browser's cookies with the connection handshake */
    withCredentials?: boolean;
}
