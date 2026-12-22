/** Text every masked value starts with */
export const SECRET_MASK_PREFIX = "***";

const FULL_MASK_LENGTH = 5;
const VISIBLE_TAIL = 3;

/**
 * Masks a sensitive value: up to 5 characters become "***", longer values keep their last 3
 */
export function maskSecret(value: string | null | undefined): string {
  if (!value) return "";
  if (value.length <= FULL_MASK_LENGTH) return SECRET_MASK_PREFIX;
  return `${SECRET_MASK_PREFIX}${value.slice(-VISIBLE_TAIL)}`;
}

/**
 * Tells whether a value is already masked, so it is never sent back as a new secret
 */
export function isMaskedSecret(value: string | null | undefined): boolean {
  return !!value && value.startsWith(SECRET_MASK_PREFIX);
}
