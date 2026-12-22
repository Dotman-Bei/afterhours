// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Landing } from "../../src/landing/Landing";

afterEach(cleanup);

describe("Landing placeholder", () => {
  it("names the product, labels the mocks and links to the exit window", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours");
    expect(screen.getByText(/labelled mock/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Launch app" }).getAttribute("href")).toBe("/app/");
  });
});
