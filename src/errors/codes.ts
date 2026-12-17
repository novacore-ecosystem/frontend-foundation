/**
 * Codes every service can answer with.
 */
export const GlobalErrorCodes = {
    SystemError: "SYS-0008",
    ServiceUnavailable: "SYS-0009",
    DatabaseError: "SYS-0010",
    ExternalServiceError: "SYS-0011",
    InternalServerError: "SYS-0012",
    OperationTimeout: "SYS-0013",
    ValidationFailed: "SYS-0100",
    InvalidInput: "SYS-0101",
    RequiredFieldMissing: "SYS-0102",
    InvalidFormat: "SYS-0103",
    InvalidLength: "SYS-0104",
    InvalidRange: "SYS-0105",
    DuplicateEntry: "SYS-0106",
    BadRequest: "SYS-0200",
    NotFound: "SYS-0201",
    Conflict: "SYS-0202",
    UnprocessableEntity: "SYS-0203",
    TooManyRequests: "SYS-0204",
    RequestTimeout: "SYS-0205",
    InvalidCredentials: "SYS-0300",
    TokenExpired: "SYS-0301",
    InvalidToken: "SYS-0302",
    InsufficientPermissions: "SYS-0303",
    Unauthorized: "SYS-0304",
    Forbidden: "SYS-0305",
    SessionExpired: "SYS-0308",
} as const;

export type GlobalErrorName = keyof typeof GlobalErrorCodes;

export type GlobalErrorCode = (typeof GlobalErrorCodes)[GlobalErrorName];
