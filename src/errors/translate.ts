import { HttpError, HttpErrorKinds } from "../http/error";
import type { InterpolationValues, Translator } from "../i18n/types";

/**
 * Reads the backend code from a thrown error or a response body.
 */
export function getErrorCode(error: unknown): string | undefined {
    if (typeof error !== "object" || error === null) return undefined;
    const { code, messageCode } = error as Record<string, unknown>;
    if (typeof messageCode === "string") return messageCode;
    return typeof code === "string" ? code : undefined;
}

/**
 * Turns any thrown value into text for the user.
 *
 * @remarks
 * Scalar fields of `details` are available as placeholders, e.g. `{{retryAfterSeconds}}`.
 */
export function translateError(error: unknown, t: Translator): string {
    const values = readValues(error);
    const keys = candidateKeys(error);
    for (const key of keys) {
        const text = t(key, values);
        if (text && text !== key) return text;
    }

    const message = readMessage(error);
    return message ?? t("errors.generic");
}

function candidateKeys(error: unknown): string[] {
    const code = getErrorCode(error);
    if (code) return [`errors.${code}`];
    if (!(error instanceof HttpError)) return [];
    if (error.kind === HttpErrorKinds.Network) return ["errors.network"];
    if (error.kind === HttpErrorKinds.Timeout) return ["errors.timeout"];
    return [];
}

/**
 * Picks the backend message, the only raw text that is safe to show.
 */
function readMessage(error: unknown): string | undefined {
    if (typeof error !== "object" || error === null) return undefined;
    if (error instanceof Error && !(error instanceof HttpError))
        return undefined;
    if (error instanceof HttpError && error.kind !== HttpErrorKinds.Api)
        return undefined;

    const { message } = error as Record<string, unknown>;
    return typeof message === "string" && message ? message : undefined;
}

function readValues(error: unknown): InterpolationValues | undefined {
    if (typeof error !== "object" || error === null) return undefined;
    const { details } = error as Record<string, unknown>;
    if (typeof details !== "object" || details === null) return undefined;

    const scalars = Object.entries(details).filter(([, value]) =>
        ["string", "number"].includes(typeof value),
    );
    return Object.fromEntries(scalars) as InterpolationValues;
}
