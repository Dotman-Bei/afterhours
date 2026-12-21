import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DESK_ERRORS, deskErrorCode, deskErrorName, parseRustErrorEnum } from "../../src/desk/errors.js";

describe("desk error names", () => {
  it("match contracts/desk/src/errors.rs code for code", () => {
    const rust = parseRustErrorEnum(readFileSync("contracts/desk/src/errors.rs", "utf8"), "DeskError");
    expect(rust.size).toBe(17);
    expect(Object.fromEntries(rust)).toEqual(Object.fromEntries(Object.entries(DESK_ERRORS).map(([code, name]) => [code, name])));
  });

  it("names known codes and nothing else", () => {
    expect(deskErrorName(4)).toBe("SellerNotAuthorized");
    expect(deskErrorName(18)).toBeUndefined();
    expect(deskErrorCode("SellerNotAuthorized")).toBe(4);
  });

  it("parses a Rust error enum", () => {
    const source = "#[contracterror]\npub enum Demo {\n    First = 1,\n    Second = 2,\n}\n";
    expect([...parseRustErrorEnum(source, "Demo")]).toEqual([
      [1, "First"],
      [2, "Second"],
    ]);
    expect(() => parseRustErrorEnum(source, "Other")).toThrow("enum Other not found");
  });
});
