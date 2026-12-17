import type { HttpError } from "./error";
import type { HttpRequest, HttpResponse } from "./types";

/**
 * A NovaCore-level interception point (`request -> interceptors -> Axios transport -> interceptors -> consumer`)
 */
export interface HttpInterceptor {
    /** Runs before the request is sent */
    onRequest?(request: HttpRequest): HttpRequest | Promise<HttpRequest>;
    /** Runs after a successful response */
    onResponse?(response: HttpResponse): HttpResponse | Promise<HttpResponse>;
    /** Runs after a request fails and has already been normalized into an HttpError */
    onError?(error: HttpError): HttpError | Promise<HttpError>;
}
