/**
 * Mirrors `NovaCore.BuildingBlock.Application.Abstractions.Common.PaginatedResult<T>` (`BuildingBlock.Application/Abstractions/Common/PaginatedResult.cs`)
 */
export interface PaginatedResult<T> {
    items: T[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    totalPages: number;
}

/**
 * Mirrors `NovaCore.BuildingBlock.Application.Abstractions.Common.CursorPaginatedResult<T>`
 */
export interface CursorPaginatedResult<T> {
    items: T[];
    nextCursor: string | null;
    hasMore: boolean;
}

/** Defaults and limits enforced by the backend's `CriteriaRequestValidator` (`BuildingBlock.Criteria/Validation/CriteriaRequestValidator.cs`) */
export const PAGINATION_DEFAULTS = {
    page: 1,
    pageSize: 20,
    maxPageSize: 200,
} as const;
