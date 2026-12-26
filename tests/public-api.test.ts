import { describe, expect, it } from "vitest";
import * as api from "../src";

describe("public API", () => {
    it.each([
        "defineAppConfig",
        "createBootstrapLoader",
        "createTranslator",
        "defineErrorCatalog",
        "translateError",
        "GlobalErrorCodes",
        "hasPermission",
        "createHttpClient",
        "createRealtimeClient",
        "AuthEndpoints",
        "MeEndpoints",
        "NotificationEndpoints",
        "TenantLookupEndpoints",
    ])("exports %s", name => {
        expect(api).toHaveProperty(name);
    });

    it.each(["axios", "HubConnection", "HubConnectionState"])(
        "does not export %s",
        name => {
            expect(api).not.toHaveProperty(name);
        },
    );
});
