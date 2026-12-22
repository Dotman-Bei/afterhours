import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RUN_ANCHOR, routeHref, runHref } from "../src/routes";

const page = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("routeHref", () => {
  it("puts each route under the base path and ends it with a slash", () => {
    expect(routeHref("landing", "/")).toBe("/");
    expect(routeHref("app", "/")).toBe("/app/");
    expect(routeHref("landing", "/afterhours/")).toBe("/afterhours/");
    expect(routeHref("app", "/afterhours/")).toBe("/afterhours/app/");
    expect(routeHref("app", "/afterhours")).toBe("/afterhours/app/");
  });

  it("defaults to Vite's BASE_URL", () => {
    expect(routeHref("app")).toBe(`${import.meta.env.BASE_URL}app/`);
  });
});

describe("runHref", () => {
  it("points at the run panel on the exit window, under the base path", () => {
    expect(RUN_ANCHOR).toBe("run");
    expect(runHref("/")).toBe("/app/#run");
    expect(runHref("/afterhours/")).toBe("/afterhours/app/#run");
    expect(runHref()).toBe(`${import.meta.env.BASE_URL}app/#run`);
  });
});

describe("static pages", () => {
  it("serves the landing from index.html and the exit window from app/index.html", () => {
    expect(page("index.html")).toContain('<script type="module" src="/src/main.tsx"></script>');
    expect(page("app/index.html")).toContain('<script type="module" src="/src/app-main.tsx"></script>');
  });
});
