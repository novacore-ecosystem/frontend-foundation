import type { ApiResponse } from "./types";

/**
 * Narrows an ApiResponse to its success branch
 */
export function isSuccessResponse<T>(
    response: ApiResponse<T>,
): response is ApiResponse<T> & { success: true } {
    return response.success === true;
}

/**
 * Narrows an ApiResponse to its failure branch (`success: false`)
 */
export function isErrorResponse<T>(
    response: ApiResponse<T>,
): response is ApiResponse<T> & { success: false } {
    return response.success === false;
}
