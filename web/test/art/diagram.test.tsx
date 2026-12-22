// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CallsDiagram } from "../../src/art/CallsDiagram";

afterEach(cleanup);

const STEPS = [
  { title: "Exit", call: "exit(seller, shares, min_out)" },
  { title: "Refill through the issuer", call: "redeem_inventory(shares)" },
  { title: "Settle", call: "settle(id)" },
];

describe("CallsDiagram", () => {
  it("draws the three calls in order, each with its name and call", () => {
    render(<CallsDiagram steps={STEPS} />);
    const figure = screen.getByRole("figure");
    expect(figure.getAttribute("aria-label")).toBe(
      "Exit: exit(seller, shares, min_out), then Refill through the issuer: redeem_inventory(shares), then Settle: settle(id)",
    );
    const stations = [...figure.querySelectorAll(".diagram__station")];
    expect(stations.map((station) => station.querySelector(".diagram__title")?.textContent)).toEqual(STEPS.map((step) => step.title));
    expect(stations.map((station) => station.querySelector("code")?.textContent)).toEqual(STEPS.map((step) => step.call));
    expect(figure.querySelectorAll('.diagram__disc[aria-hidden="true"]')).toHaveLength(3);
  });

  it("adds no words or numbers of its own", () => {
    const { container } = render(<CallsDiagram steps={STEPS} />);
    expect(container.textContent).toBe(STEPS.map((step) => `${step.title}${step.call}`).join(""));
  });
});
