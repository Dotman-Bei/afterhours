import type { BrowserRun } from "./shared";
import { recordFile } from "./summary";

/** The parts of `document` and `URL` a download needs; tests pass fakes. */
export interface DocumentLike {
  createElement(tag: "a"): { href: string; download: string; click(): void };
}
export interface UrlLike {
  createObjectURL(blob: Blob): string;
  revokeObjectURL(url: string): void;
}

/**
 * Saves a finished run's record through the browser's own download, as `browser-run-testnet.json`.
 * Only when the visitor asks: the page itself stores nothing (spec section 8.6).
 */
export function downloadRecord(record: BrowserRun, doc: DocumentLike = document, urls: UrlLike = URL): void {
  const file = recordFile(record);
  const href = urls.createObjectURL(new Blob([file.text], { type: file.type }));
  const link = doc.createElement("a");
  link.href = href;
  link.download = file.name;
  link.click();
  setTimeout(() => urls.revokeObjectURL(href), 1_000);
}
