import { describe, expect, it } from "vitest";
import { isMaskedSecret, maskSecret } from "../../src/secret";

describe("maskSecret", () => {
  it.each([
    ["abc", "***"],
    ["01234", "***"],
    ["012345", "***345"],
    ["012345678", "***678"],
  ])("masks %s", (value, expected) => {
    expect(maskSecret(value)).toBe(expected);
  });

  it("keeps empty values empty", () => {
    expect(maskSecret(null)).toBe("");
    expect(maskSecret("")).toBe("");
  });
});

describe("isMaskedSecret", () => {
  it("detects the mask prefix", () => {
    expect(isMaskedSecret("***")).toBe(true);
    expect(isMaskedSecret("***345")).toBe(true);
    expect(isMaskedSecret("secret")).toBe(false);
    expect(isMaskedSecret(null)).toBe(false);
  });
});
