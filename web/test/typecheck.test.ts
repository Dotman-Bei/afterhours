import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("web typecheck", () => {
  it("tsc reports no errors", () => {
    const output = execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"], { encoding: "utf8" });
    expect(output).toBe("");
  });
});
