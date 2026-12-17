import { describe, expect, it } from "vitest";
import { createTranslator, TranslationMissingError } from "../../src/i18n";

const app = {
    en: { save: "Save now", greet: "Hi {{name}}" },
    vi: { save: "Lưu ngay" },
};
const base = {
    en: { save: "Save", cancel: "Cancel", nested: { close: "Close" } },
    vi: { save: "Lưu", cancel: "Huỷ" },
};
const layers = [app, base];
const vi = { locale: "vi", fallbackLocale: "en" };

describe("createTranslator", () => {
    it("returns the override before any layer", () => {
        const t = createTranslator(
            { overrides: { save: "Ghi lại" }, layers },
            vi,
        );
        expect(t("save")).toBe("Ghi lại");
    });

    it("takes layers in order", () => {
        expect(createTranslator({ layers }, vi)("save")).toBe("Lưu ngay");
        expect(createTranslator({ layers }, vi)("cancel")).toBe("Huỷ");
    });

    it("tries every layer of the active locale before the fallback locale", () => {
        const t = createTranslator(
            { layers: [{ en: { x: "app en" } }, { vi: { x: "base vi" } }] },
            vi,
        );
        expect(t("x")).toBe("base vi");
    });

    it("uses the fallback locale when the active one has no text", () => {
        expect(createTranslator({ layers }, vi)("nested.close")).toBe("Close");
    });

    it("interpolates values", () => {
        const t = createTranslator({ layers }, { locale: "en" });
        expect(t("greet", { name: "Tan" })).toBe("Hi Tan");
    });

    it("honours custom placeholder delimiters", () => {
        const t = createTranslator(
            { overrides: { greet: "Hi [name]" } },
            { locale: "en", interpolation: { prefix: "[", suffix: "]" } },
        );
        expect(t("greet", { name: "Tan" })).toBe("Hi Tan");
    });

    it("applies the missing-key strategy", () => {
        const make = (onMissingKey: "key" | "empty") =>
            createTranslator({ layers }, { locale: "en", onMissingKey });
        expect(make("key")("nope")).toBe("nope");
        expect(make("empty")("nope")).toBe("");
    });

    it("throws in strict mode", () => {
        const t = createTranslator({ layers }, { locale: "en", strict: true });
        expect(() => t("nope")).toThrow(TranslationMissingError);
    });

    it("switches locale for one call", () => {
        const t = createTranslator({ layers }, vi);
        expect(t("cancel", undefined, { locale: "en" })).toBe("Cancel");
    });
});
