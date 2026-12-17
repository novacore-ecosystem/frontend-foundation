/**
 * Mirrors the backend's canonical API response envelope
 */
export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    /** String error/message code, e.g. `"001"`, `"700"` */
    messageCode?: string | null;
    data?: T | null;
    details?: unknown | null;
}
