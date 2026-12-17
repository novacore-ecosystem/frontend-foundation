import { describe, expect, it } from "vitest";
import { MeEndpoints } from "../../src/me";

describe("MeEndpoints", () => {
    it.each([
        ["get", "GET", "/me"],
        ["getDetail", "GET", "/me/detail"],
        ["updateProfile", "PUT", "/me/profile"],
        ["updateBasicInfo", "PUT", "/me/basic-info"],
        ["updateAvatar", "PUT", "/me/avatar"],
        ["removeAvatar", "DELETE", "/me/avatar"],
        ["changePassword", "PUT", "/me/password"],
        ["changeUsername", "PUT", "/me/username"],
        ["requestEmailChange", "PUT", "/me/email"],
        ["confirmEmailChange", "POST", "/me/email/confirm"],
    ] as const)("%s is %s %s", (name, method, path) => {
        expect(MeEndpoints[name]).toEqual({ method, path });
    });
});
