import { parseDateInput } from "./parse";
import type { DateInput } from "./types";

function daysInMonth(year: number, monthIndex: number): number {
    return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Adds `amount` calendar days (may be negative)
 */
export function addDays(input: DateInput, amount: number): Date {
    const date = parseDateInput(input);
    date.setDate(date.getDate() + amount);
    return date;
}

/**
 * Adds `amount` calendar weeks (may be negative)
 */
export function addWeeks(input: DateInput, amount: number): Date {
    return addDays(input, amount * 7);
}

/**
 * Adds `amount` calendar months (may be negative)
 */
export function addMonths(input: DateInput, amount: number): Date {
    const original = parseDateInput(input);
    const day = original.getDate();
    const result = new Date(original.getTime());
    result.setDate(1);
    result.setMonth(result.getMonth() + amount);
    result.setDate(
        Math.min(day, daysInMonth(result.getFullYear(), result.getMonth())),
    );
    return result;
}

/**
 * Adds `amount` calendar years (may be negative)
 */
export function addYears(input: DateInput, amount: number): Date {
    const original = parseDateInput(input);
    const month = original.getMonth();
    const day = original.getDate();
    const result = new Date(original.getTime());
    result.setDate(1);
    result.setFullYear(result.getFullYear() + amount);
    result.setMonth(month);
    result.setDate(Math.min(day, daysInMonth(result.getFullYear(), month)));
    return result;
}

/**
 * Subtracts `amount` calendar days
 */
export function subtractDays(input: DateInput, amount: number): Date {
    return addDays(input, -amount);
}

/**
 * Subtracts `amount` calendar weeks
 */
export function subtractWeeks(input: DateInput, amount: number): Date {
    return addWeeks(input, -amount);
}

/**
 * Subtracts `amount` calendar months
 */
export function subtractMonths(input: DateInput, amount: number): Date {
    return addMonths(input, -amount);
}

/**
 * Subtracts `amount` calendar years
 */
export function subtractYears(input: DateInput, amount: number): Date {
    return addYears(input, -amount);
}

/**
 * Returns a new `Date` set to local midnight (00:00:00.000) of the given day
 */
export function startOfDay(input: DateInput): Date {
    const date = parseDateInput(input);
    date.setHours(0, 0, 0, 0);
    return date;
}

/**
 * Returns a new `Date` set to the last local millisecond (23:59:59.999) of the given day
 */
export function endOfDay(input: DateInput): Date {
    const date = parseDateInput(input);
    date.setHours(23, 59, 59, 999);
    return date;
}
