// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

describe("web scaffold", () => {
  it("renders the placeholder with the mocks disclosure", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByText(/labelled mock/)).toBeTruthy();
  });
});
