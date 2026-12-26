import { describe, expect, it } from "vitest";
import { resolveEndpointPath } from "../../src/http/endpoint";
import { TenantLookupEndpoints } from "../../src/tenant-lookup";

describe("TenantLookupEndpoints", () => {
  it("searches tenants with a GET", () => {
    expect(TenantLookupEndpoints.searchTenants).toEqual({
      method: "GET",
      path: "/public/tenants",
    });
  });

  it("puts the tenant and app codes in the client key path", () => {
    const { path, remaining } = resolveEndpointPath(
      TenantLookupEndpoints.getClientKey.path,
      { tenantCode: "acme", appCode: "nova-account" },
    );

    expect(path).toBe("/public/tenants/acme/apps/nova-account/client-key");
    expect(remaining).toEqual({});
  });
});
