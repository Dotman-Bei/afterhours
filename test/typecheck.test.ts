import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("typecheck", () => {
  it("tsc -p tsconfig.json reports no errors", () => {
    let output = "";
    try {
      output = execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"], {
        encoding: "utf8",
      });
    } catch (error) {
      const failed = error as { stdout?: string; stderr?: string };
      output = `${failed.stdout ?? ""}${failed.stderr ?? ""}` || String(error);
    }
    expect(output).toBe("");
  });
});
