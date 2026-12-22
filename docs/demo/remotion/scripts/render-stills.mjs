// Renders the storyboard stills into ../storyboard/ (committed PNGs: cards and caption layout, no footage).
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const out = resolve(root, "..", "storyboard");
mkdirSync(out, { recursive: true });
const run = (id, file, props) => {
  // relative output path and a quoted props string: the project path contains spaces and the shell would split it
  const args = ["remotion", "still", "src/index.ts", id, `../storyboard/${file}`];
  if (props) args.push(JSON.stringify(`--props=${JSON.stringify(props)}`));
  execFileSync("npx", args, { cwd: root, stdio: "inherit", shell: true });
};
run("Title", "00-title.png");
for (const id of ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"]) run("Board", `${id}.png`, { sceneId: id });
run("Outro", "99-outro.png");
