/** A tenant found by the public search */
export interface PublicTenant {
  /** Short code of the tenant */
  code: string;
  /** Display name */
  name: string;
}

export interface PublicTenantSearchRequest {
  /** Part of the name or the exact code, at least 2 characters */
  search: string;
  /** Most results to return, up to 20 */
  take?: number;
}

export interface PublicClientKeyRequest {
  /** Code of the picked tenant */
  tenantCode: string;
  /** Code of the app asking */
  appCode: string;
}

export interface PublicClientKey {
  /** Public client key of the app for the tenant */
  clientKey: string;
}
