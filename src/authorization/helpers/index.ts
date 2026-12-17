/** Permission key such as `role:manage` */
export type Permission = string;

/** Key that grants everything */
export const ROOT_PERMISSION = "system:root";

/**
 * Checks whether the owned keys grant a permission
 *
 * @remarks
 * Granted by the root key, the exact key, or the `<module>:full` key. Root is never implied by a module key.
 */
export function hasPermission(
    owned: readonly string[],
    permission: Permission): boolean {
    if (owned.includes(ROOT_PERMISSION) || owned.includes(permission))
        return true;

    const separatorIndex = permission.indexOf(":");
    if (separatorIndex <= 0 || permission === ROOT_PERMISSION) return false;

    return owned.includes(`${permission.slice(0, separatorIndex)}:full`);
}

/**
 * Checks that at least one of the permissions is granted
 */
export function hasAnyPermission(
    owned: readonly string[],
    required: readonly Permission[]): boolean {
    return required.some(permission => hasPermission(owned, permission));
}

/**
 * Checks that every one of the permissions is granted
 */
export function hasAllPermissions(
    owned: readonly string[],
    required: readonly Permission[]): boolean {
    return required.every(permission => hasPermission(owned, permission));
}
