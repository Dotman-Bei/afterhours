/** The project repository (the README's clone URL). It is public from the submission's closing pass on. */
export const REPO_URL = "https://github.com/Dotman-Bei/afterhours";

/** A file on the main branch, such as `README.md`. */
export function repoFile(path: string): string {
  return `${REPO_URL}/blob/main/${path}`;
}

/** The tree at a tag, such as `reference-musthave`. */
export function repoTag(tag: string): string {
  return `${REPO_URL}/tree/${tag}`;
}
