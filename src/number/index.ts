export interface FormatNumberOptions extends Intl.NumberFormatOptions {
    /** BCP 47 locale tag */
    locale?: string;
}

/**
 * Formats a number using `Intl.NumberFormat` with the given locale/options
 */
export function formatNumber(
    value: number,
    options: FormatNumberOptions = {}): string {
    const { locale, ...intlOptions } = options;
    return new Intl.NumberFormat(locale, intlOptions).format(value);
}

export interface FormatDecimalOptions {
    /** BCP 47 locale tag */
    locale?: string;
    /** Minimum number of fraction digits */
    minimumFractionDigits?: number;
    /** Maximum number of fraction digits */
    maximumFractionDigits?: number;
}

/**
 * Formats a number as a decimal value with a fixed fraction-digit range
 */
export function formatDecimal(
    value: number,
    options: FormatDecimalOptions = {}): string {
    const {
        locale,
        minimumFractionDigits = 0,
        maximumFractionDigits = 2,
    } = options;
    return new Intl.NumberFormat(
        locale,
        {
            style: "decimal",
            minimumFractionDigits,
            maximumFractionDigits,
        }).format(value);
}

export interface FormatPercentOptions {
    /** BCP 47 locale tag */
    locale?: string;
    /** Minimum number of fraction digits */
    minimumFractionDigits?: number;
    /** Maximum number of fraction digits */
    maximumFractionDigits?: number;
}

/**
 * Formats a number as a percentage
 */
export function formatPercent(
    value: number,
    options: FormatPercentOptions = {}): string {
    const {
        locale,
        minimumFractionDigits = 0,
        maximumFractionDigits = 0,
    } = options;
    return new Intl.NumberFormat(
        locale,
        {
            style: "percent",
            minimumFractionDigits,
            maximumFractionDigits,
        }).format(value);
}
