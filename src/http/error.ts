import type { ValidationFieldError } from "../api/error";

/** Classifies why an HttpError occurred, independent of the transport that produced it */
export const HttpErrorKinds = {
    Network: "network",
    Timeout: "timeout",
    Cancelled: "cancelled",
    Api: "api",
    Unknown: "unknown",
} as const satisfies Record<string, string>;

export type HttpErrorKind =
    (typeof HttpErrorKinds)[keyof typeof HttpErrorKinds];

export interface HttpErrorInit {
    kind: HttpErrorKind;
    message: string;
    /** HTTP status code, present only for HttpErrorKinds.Api */
    status?: number;
    /** Backend error/message code, e.g. `ApiResponse.messageCode` */
    code?: string;
    /** Raw `ApiResponse.details`, whatever shape the backend happened to send */
    details?: unknown;
    /** Parsed per-field validation errors, when `details` matches that shape */
    validationErrors?: ValidationFieldError[];
    requestId?: string;
    /** The underlying transport error (an Axios error internally), kept only for logging/debugging */
    cause?: unknown;
}

/**
 * The single error type this package's HTTP client ever throws
 */
export class HttpError extends Error {
    readonly kind: HttpErrorKind;
    readonly status?: number;
    readonly code?: string;
    readonly details?: unknown;
    readonly validationErrors?: ValidationFieldError[];
    readonly requestId?: string;

    constructor(init: HttpErrorInit) {
        super(
            init.message,
            init.cause !== undefined ? { cause: init.cause } : undefined);
        this.name = "HttpError";
        this.kind = init.kind;
        this.status = init.status;
        this.code = init.code;
        this.details = init.details;
        this.validationErrors = init.validationErrors;
        this.requestId = init.requestId;
    }
}
