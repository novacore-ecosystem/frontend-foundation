/** Mirrors `NovaCore.BuildingBlock.Criteria.Enums.CriteriaOperator` (`BuildingBlock.Criteria/Enums/CriteriaOperator.cs`) */
export const CriteriaOperators = {
    Eq: "eq",
    Ne: "ne",
    Gt: "gt",
    Gte: "gte",
    Lt: "lt",
    Lte: "lte",
    Contains: "c",
    StartsWith: "sw",
    EndsWith: "ew",
    In: "in",
    NotIn: "nin",
    Between: "between",
    IsNull: "null",
    IsNotNull: "notnull",
} as const satisfies Record<string, string>;

/**
 * A valid `CriteriaOperator` wire code, e.g. `"eq"` or `"sw"`
 */
export type CriteriaOperator =
    (typeof CriteriaOperators)[keyof typeof CriteriaOperators];

/** Mirrors `NovaCore.BuildingBlock.Criteria.Requests.SortDirection` */
export const SortDirections = {
    Asc: "asc",
    Desc: "desc",
} as const satisfies Record<string, string>;

/**
 * A valid `SortDirection` wire value
 */
export type SortDirection =
    (typeof SortDirections)[keyof typeof SortDirections];
