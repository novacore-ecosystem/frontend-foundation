import { endpoint } from "../http/endpoint";
import { HttpMethods } from "../http/types";
import type {
    AuthTokens,
    LoginRequest,
    LogoutRequest,
    RefreshTokenRequest,
} from "./types";

const post = <TRequest, TResponse = void>(path: string) =>
    endpoint<TRequest, TResponse>({ method: HttpMethods.Post, path });

/**
 * Endpoints under `/auth` of the accounts service
 *
 * @remarks
 * Registration, email and password-recovery bodies vary per app, so they are typed as open records.
 */
export const AuthEndpoints = {
    login: post<LoginRequest, AuthTokens>("/auth/login"),
    refresh: post<RefreshTokenRequest, AuthTokens>("/auth/refresh"),
    logout: post<LogoutRequest>("/auth/logout"),
    register: post<Record<string, unknown>, unknown>("/auth/register"),
    confirmEmail: post<Record<string, unknown>>("/auth/confirm-email"),
    resendEmailVerification: post<Record<string, unknown>>(
        "/auth/resend-email-verification",
    ),
    forgotPassword: post<Record<string, unknown>>("/auth/forgot-password"),
    resetPassword: post<Record<string, unknown>>("/auth/reset-password"),
} as const;
