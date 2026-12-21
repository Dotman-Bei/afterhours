import { existsSync, readFileSync } from "node:fs";
import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";

describe("scaffold", () => {
  it("loads the pinned Stellar SDK", () => {
    expect(Networks.TESTNET).toBe("Test SDF Network ; September 2015");
  });

  it("ships the Apache-2.0 license", () => {
    expect(existsSync("LICENSE")).toBe(true);
    expect(readFileSync("LICENSE", "utf8")).toContain("Apache License");
  });

  it("pins exact versions", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.dependencies["@stellar/stellar-sdk"]).toBe("17.4.0");
    expect(pkg.dependencies.tsx).toBe("4.23.16");
    expect(pkg.devDependencies.vitest).toBe("4.1.12");
  });
});
