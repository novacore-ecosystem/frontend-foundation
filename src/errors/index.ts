export { GlobalErrorCodes } from "./codes";
export type { GlobalErrorCode, GlobalErrorName } from "./codes";
export { defineErrorCatalog } from "./catalog";
export type {
    ErrorCatalog,
    ErrorCatalogInput,
    ErrorCodeDefinition,
    ErrorMessages,
} from "./catalog";
export { getErrorCode, translateError } from "./translate";
