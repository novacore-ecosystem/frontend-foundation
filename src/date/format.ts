import { parseDateInput } from "./parse";
import type { DateInput } from "./types";

export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
    /** BCP 47 locale tag */
    locale?: string;
}

/**
 * Formats a date-only value using `Intl.DateTimeFormat`
 */
export function formatDate(
    input: DateInput,
    options: FormatDateOptions = {}): string {
    const { locale, ...intlOptions } = options;
    const hasStyleOrFields = Object.keys(intlOptions).length > 0;
    const formatter = new Intl.DateTimeFormat(
        locale,
        hasStyleOrFields ? intlOptions : { dateStyle: "medium" });
    return formatter.format(parseDateInput(input));
}

/**
 * Formats a date and time value using `Intl.DateTimeFormat`
 */
export function formatDateTime(
    input: DateInput,
    options: FormatDateOptions = {}): string {
    const { locale, ...intlOptions } = options;
    const hasStyleOrFields = Object.keys(intlOptions).length > 0;
    const formatter = new Intl.DateTimeFormat(
        locale,
        hasStyleOrFields
            ? intlOptions
            : { dateStyle: "medium", timeStyle: "short" });
    return formatter.format(parseDateInput(input));
}
