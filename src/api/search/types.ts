import type { CriteriaOperator, SortDirection } from "./operators";

/**
 * A single filter value
 */
export type CriteriaScalarValue = string | number | boolean;

/**
 * Mirrors the backend's `CriteriaFilter.Value` (`System.Text.Json.JsonElement?`)
 */
export type CriteriaFilterValue =
    CriteriaScalarValue | CriteriaScalarValue[] | null;

/**
 * Mirrors `NovaCore.BuildingBlock.Criteria.Requests.CriteriaFilter` (`CriteriaFilter(string Field
 */
export interface CriteriaFilter {
    field: string;
    operator: CriteriaOperator;
    value?: CriteriaFilterValue;
}

/**
 * Mirrors `NovaCore.BuildingBlock.Criteria.Requests.CriteriaSort` (`CriteriaSort(string Field
 */
export interface CriteriaSort {
    field: string;
    direction: SortDirection;
}

/**
 * Mirrors `NovaCore.BuildingBlock.Criteria.Requests.CriteriaRequest`
 */
export interface CriteriaRequest {
    keyword?: string;
    filters?: CriteriaFilter[];
    sorts?: CriteriaSort[];
    page?: number;
    pageSize?: number;
}
