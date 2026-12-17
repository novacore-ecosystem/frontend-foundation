import {
    isValidPhoneNumber as isValidPhoneNumberImpl,
    parsePhoneNumberFromString,
    type CountryCode,
} from "libphonenumber-js";

export type PhoneRegionCode = CountryCode;

/**
 * Formats a phone number for display
 */
export function formatPhoneNumber(
    value: string,
    region?: PhoneRegionCode,
    style: "international" | "national" = "international"): string | null {
    const phoneNumber = parsePhoneNumberFromString(value, region);
    if (!phoneNumber) return null;
    return style === "national"
        ? phoneNumber.formatNational()
        : phoneNumber.formatInternational();
}

/**
 * Normalizes a phone number to E.164 form (e.g. `"+84969123456"`)
 */
export function normalizePhoneNumber(
    value: string,
    region?: PhoneRegionCode): string | null {
    const phoneNumber = parsePhoneNumberFromString(value, region);
    if (!phoneNumber) return null;
    return phoneNumber.number;
}

/**
 * Returns true if `value` is a valid phone number for the given (or inferred, if E.164) region
 */
export function isValidPhoneNumber(
    value: string,
    region?: PhoneRegionCode): boolean {
    return isValidPhoneNumberImpl(value, region);
}
