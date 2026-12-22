import { type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";

/** Renders one page into `#root`. Each route's entry imports the fonts and base styles first, then calls this once. */
export function mount(page: ReactNode): void {
  const root = document.getElementById("root");
  if (root === null) throw new Error("the page has no #root element");
  createRoot(root).render(<StrictMode>{page}</StrictMode>);
}
