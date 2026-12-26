import { endpoint } from "../http/endpoint";
import { HttpMethods } from "../http/types";
import type {
  PublicClientKey,
  PublicClientKeyRequest,
  PublicTenant,
  PublicTenantSearchRequest,
} from "./types";

/** Public endpoints of the tenant service used before sign-in */
export const TenantLookupEndpoints = {
  searchTenants: endpoint<PublicTenantSearchRequest, PublicTenant[]>({
    method: HttpMethods.Get,
    path: "/public/tenants",
  }),
  getClientKey: endpoint<PublicClientKeyRequest, PublicClientKey>({
    method: HttpMethods.Get,
    path: "/public/tenants/:tenantCode/apps/:appCode/client-key",
  }),
} as const;
