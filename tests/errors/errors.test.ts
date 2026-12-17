import { describe, expect, it } from "vitest";
import {
    defineErrorCatalog,
    GlobalErrorCodes,
    translateError,
} from "../../src/errors";
import { HttpError } from "../../src/http";
import { createTranslator, TRANSLATION_RESOURCES } from "../../src/i18n";
import type { TranslationBundle, TranslationDictionary } from "../../src/i18n";

const apiError = (code: string, message = "raw", details?: unknown) =>
    new HttpError({ kind: "api", status: 400, code, message, details });

const catalog = defineErrorCatalog({
    codes: {
        OutOfStock: {
            code: "INV-0012",
            messages: { vi: "Hết hàng rồi", en: "Out of stock" },
        },
    },
    override: {
        InvalidCredentials: { vi: "Sai tài khoản hoặc mật khẩu nha" },
    },
});

function t(
    locale: string,
    overrides?: TranslationDictionary,
    extra: TranslationBundle = {},
) {
    return createTranslator(
        {
            overrides,
            layers: [extra, catalog.messages, TRANSLATION_RESOURCES],
        },
        { locale, fallbackLocale: "en" },
    );
}

describe("defineErrorCatalog", () => {
    it("exposes global and app codes as constants", () => {
        expect(catalog.codes.NotFound).toBe("SYS-0201");
        expect(catalog.codes.OutOfStock).toBe("INV-0012");
    });

    it("matches thrown errors and response bodies by name", () => {
        expect(catalog.is(apiError("INV-0012"), "OutOfStock")).toBe(true);
        expect(catalog.is({ messageCode: "SYS-0201" }, "NotFound")).toBe(true);
        expect(catalog.is(new Error("x"), "NotFound")).toBe(false);
    });

    it("rejects a code value used twice", () => {
        const messages = { en: "x" };
        expect(() =>
            defineErrorCatalog({
                codes: {
                    A: { code: "X-1", messages },
                    B: { code: "X-1", messages },
                },
            }),
        ).toThrow(/both "A" and "B"/);
    });

    it("rejects an app code that reuses a global value", () => {
        expect(() =>
            defineErrorCatalog({
                codes: {
                    Mine: { code: "SYS-0201", messages: { en: "x" } },
                },
            }),
        ).toThrow(/NotFound/);
    });
});

describe("translateError", () => {
    it("has a text for every global code in every shipped locale", () => {
        for (const locale of ["en", "vi", "zh-CN"])
            for (const code of Object.values(GlobalErrorCodes)) {
                const key = `errors.${code}`;
                expect(t(locale)(key)).not.toBe(key);
            }
    });

    it("uses the app text for an app code", () => {
        expect(translateError(apiError("INV-0012"), t("vi"))).toBe(
            "Hết hàng rồi",
        );
    });

    it("prefers the app wording of a global code, per locale", () => {
        const error = apiError("SYS-0300");
        expect(translateError(error, t("vi"))).toBe(
            "Sai tài khoản hoặc mật khẩu nha",
        );
        expect(translateError(error, t("en"))).toBe("Invalid credentials");
    });

    it("lets a runtime override win over the app", () => {
        const overrides = { errors: { "INV-0012": "Kho hết mất rồi" } };
        expect(translateError(apiError("INV-0012"), t("vi", overrides))).toBe(
            "Kho hết mất rồi",
        );
    });

    it("interpolates scalar details", () => {
        const extra = {
            vi: { "errors.SYS-0204": "Thử lại sau {{retryAfterSeconds}} giây" },
        };
        const error = apiError("SYS-0204", "raw", { retryAfterSeconds: 15 });
        expect(translateError(error, t("vi", undefined, extra))).toBe(
            "Thử lại sau 15 giây",
        );
    });

    it("falls back to the backend message for an unknown code", () => {
        expect(translateError(apiError("ZZ-1", "Backend says"), t("vi"))).toBe(
            "Backend says",
        );
    });

    it("describes transport failures", () => {
        const error = new HttpError({ kind: "network", message: "ECONN" });
        expect(translateError(error, t("en"))).toMatch(/Cannot reach/);
    });

    it("never shows the message of a non-API exception", () => {
        expect(translateError(new TypeError("x is null"), t("en"))).toBe(
            "An unexpected error occurred",
        );
    });
});
