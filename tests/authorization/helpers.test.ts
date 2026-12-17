import { describe, expect, it } from "vitest";
import {
    hasAllPermissions,
    hasAnyPermission,
    hasPermission,
    ROOT_PERMISSION,
} from "../../src/authorization";

describe("permission helpers", () => {
    it.each([
        [["role:view"], "role:view", true],
        [["role:view"], "role:manage", false],
        [["role:full"], "role:manage", true],
        [["role:full"], "account:view", false],
        [[ROOT_PERMISSION], "anything:at-all", true],
        [["system:full"], ROOT_PERMISSION, false],
        [[], "role:view", false],
    ])("%j grants %s: %s", (owned, required, expected) => {
        expect(hasPermission(owned, required)).toBe(expected);
    });

    it("any needs one, all needs every key", () => {
        const owned = ["role:view"];
        const required = ["role:view", "role:manage"];
        expect(hasAnyPermission(owned, required)).toBe(true);
        expect(hasAllPermissions(owned, required)).toBe(false);
    });
});
