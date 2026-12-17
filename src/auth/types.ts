export interface AuthTokens {
    /** Bearer token of API calls */
    accessToken: string;
    /** ISO time the access token stops working */
    accessTokenExpiresAt: string;
    /** Single-use token exchanged for the next pair */
    refreshToken: string;
    /** ISO time the refresh token stops working */
    refreshTokenExpiresAt: string;
}

export interface LoginRequest {
    /** Email or username */
    identifier: string;
    /** Plain password */
    password: string;
}

export interface RefreshTokenRequest {
    /** Current refresh token */
    refreshToken: string;
}

export type LogoutRequest = RefreshTokenRequest;
