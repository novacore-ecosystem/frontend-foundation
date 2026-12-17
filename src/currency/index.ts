export interface FormatCurrencyOptions {
    /** BCP 47 locale tag */
    locale?: string;
    /** How the currency should be displayed */
    currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
    /** Overrides the currency's default minimum fraction digits */
    minimumFractionDigits?: number;
    /** Overrides the currency's default maximum fraction digits */
    maximumFractionDigits?: number;
}

/**
 * Formats a numeric amount as currency
 */
export function formatCurrency(
    value: number,
    currencyCode: string,
    options: FormatCurrencyOptions = {}): string {
    const {
        locale,
        currencyDisplay = "symbol",
        minimumFractionDigits,
        maximumFractionDigits,
    } = options;
    return new Intl.NumberFormat(
        locale,
        {
            style: "currency",
            currency: currencyCode,
            currencyDisplay,
            ...(minimumFractionDigits !== undefined
                ? { minimumFractionDigits }
                : {}),
            ...(maximumFractionDigits !== undefined
                ? { maximumFractionDigits }
                : {}),
        }).format(value);
}
