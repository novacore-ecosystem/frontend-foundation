/**
 * Authentication contract shared by `http` and `realtime`
 */
export interface TokenProvider {
    /**
     * Returns the current access token, or `null` if unauthenticated
     */
    getAccessToken(): string | null | Promise<string | null>;
    /** Called after a request fails due to an expired/invalid token (HTTP 401) to obtain a fresh token before retrying once */
    refreshAccessToken?(): string | null | Promise<string | null>;
}
