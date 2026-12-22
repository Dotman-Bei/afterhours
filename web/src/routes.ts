/** The site's two routes (spec section 8.1). Each is its own static page under the Vite base path. */
export type Route = "landing" | "app";

const PATHS: Record<Route, string> = { landing: "", app: "app/" };

/**
 * A route's href under `base` (default: Vite's `BASE_URL`, which `AFTERHOURS_WEB_BASE` sets at build
 * time). It always ends in `/`, so `/app/` resolves to `app/index.html` on any static host.
 */
export function routeHref(route: Route, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  return `${root}${PATHS[route]}`;
}

/** The id of the "Run the story" panel on `/app/` (spec section 8.6). */
export const RUN_ANCHOR = "run";

/** The run panel's href: the exit window with the `#run` anchor. The landing's "Run it in your browser" links here. */
export function runHref(base: string = import.meta.env.BASE_URL): string {
  return `${routeHref("app", base)}#${RUN_ANCHOR}`;
}
