/** Mirrors `RegexPatterns.Email()` */
export const EMAIL_PATTERN =
    "^((?!\\.)[\\w\\-_.]*[^.])(@\\w+)(\\.\\w+(\\.\\w+)?[^.\\W])$";
export const EMAIL_REGEX =
    /^((?!\.)[\w\-_.]*[^.])(@\w+)(\.\w+(\.\w+)?[^.\W])$/i;

/** Mirrors `RegexPatterns.Slug()` */
export const SLUG_PATTERN = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

/** Mirrors `RegexPatterns.Sku()` */
export const SKU_PATTERN = "^[A-Z1-9](?!.*--)[A-Z0-9-]{1,28}[A-Z0-9]$";
export const SKU_REGEX = /^[A-Z1-9](?!.*--)[A-Z0-9-]{1,28}[A-Z0-9]$/i;

/** Mirrors `RegexPatterns.BarcodeFormat()` */
export const BARCODE_PATTERN = "^[0-9]{8,14}$";
export const BARCODE_REGEX = /^[0-9]{8,14}$/;
