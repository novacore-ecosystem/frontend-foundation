import { describe, expect, it } from "vitest";
import { AuthEndpoints } from "../../src/auth";

describe("AuthEndpoints", () => {
    it.each([
        ["login", "/auth/login"],
        ["refresh", "/auth/refresh"],
        ["logout", "/auth/logout"],
        ["register", "/auth/register"],
        ["confirmEmail", "/auth/confirm-email"],
        ["resendEmailVerification", "/auth/resend-email-verification"],
        ["forgotPassword", "/auth/forgot-password"],
        ["resetPassword", "/auth/reset-password"],
    ] as const)("%s posts to %s", (name, path) => {
        expect(AuthEndpoints[name]).toEqual({ method: "POST", path });
    });
});
