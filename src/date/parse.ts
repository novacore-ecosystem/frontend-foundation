import type { DateInput } from "./types";

const ISO_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/u;
const SLASH_DATE_ONLY = /^(\d{4})\/(\d{2})\/(\d{2})$/u;

/**
 * Parses a DateInput into a `Date` instance
 */
export function parseDateInput(input: DateInput): Date {
    if (input instanceof Date) {
        if (Number.isNaN(input.getTime())) {
            throw new TypeError(
                "parseDateInput: received an invalid Date instance",
            );
        }
        return new Date(input.getTime());
    }

    if (typeof input === "number") {
        const date = new Date(input);
        if (Number.isNaN(date.getTime())) {
            throw new TypeError(`parseDateInput: invalid timestamp "${input}"`);
        }
        return date;
    }

    if (typeof input === "string") {
        const dateOnly =
            ISO_DATE_ONLY.exec(input) ?? SLASH_DATE_ONLY.exec(input);
        if (dateOnly) {
            const [, yearStr, monthStr, dayStr] = dateOnly as unknown as [
                string,
                string,
                string,
                string,
            ];
            const year = Number(yearStr);
            const month = Number(monthStr);
            const day = Number(dayStr);
            const date = new Date(year, month - 1, day);
            const isValidCalendarDate =
                date.getFullYear() === year &&
                date.getMonth() === month - 1 &&
                date.getDate() === day;
            if (!isValidCalendarDate) {
                throw new TypeError(
                    `parseDateInput: "${input}" is not a valid calendar date`,
                );
            }
            return date;
        }

        const parsed = new Date(input);
        if (Number.isNaN(parsed.getTime())) {
            throw new TypeError(
                `parseDateInput: unable to parse date string "${input}"`,
            );
        }
        return parsed;
    }

    throw new TypeError(
        `parseDateInput: unsupported input type "${typeof input}"`,
    );
}
