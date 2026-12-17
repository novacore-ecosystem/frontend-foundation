import { PAGINATION_DEFAULTS } from "../pagination/types";
import type {
    CriteriaFilter,
    CriteriaFilterValue,
    CriteriaRequest,
    CriteriaSort,
} from "./types";
import type { CriteriaOperator, SortDirection } from "./operators";
import { SortDirections } from "./operators";

/**
 * Builds a CriteriaFilter without hand-typing the operator's wire code
 */
export function criteriaFilter(
    field: string,
    operator: CriteriaOperator,
    value?: CriteriaFilterValue): CriteriaFilter {
    return value === undefined
        ? { field, operator }
        : { field, operator, value };
}

/**
 * Builds a CriteriaSort
 */
export function criteriaSort(
    field: string,
    direction: SortDirection = SortDirections.Asc): CriteriaSort {
    return { field, direction };
}

/**
 * Builds a CriteriaRequest with backend-matching defaults applied (`page: 1`
 */
export function buildCriteriaRequest(
    input: CriteriaRequest = {},
): Required<Omit<CriteriaRequest, "keyword">> &
    Pick<CriteriaRequest, "keyword"> {
    return {
        keyword: input.keyword,
        filters: input.filters ?? [],
        sorts: input.sorts ?? [],
        page: input.page ?? PAGINATION_DEFAULTS.page,
        pageSize: input.pageSize ?? PAGINATION_DEFAULTS.pageSize,
    };
}
