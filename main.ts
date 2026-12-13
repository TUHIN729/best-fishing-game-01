// main.ts — hands Glass Eel Hours in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with the kit's buildDossier.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// The caps this bounty grades under.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  const entries = readdirSync(from, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) files += copyTree(src, dst);
    else if (entry.isFile()) { copyFileSync(src, dst); files += 1; }
    else throw new Error("not a plain file or directory: " + src);
  }
  return files;
}

function main(): void {
  for (const name of ["game", "screenshots"]) {
    const src = join(root, name);
    if (!existsSync(src) || !statSync(src).isDirectory()) {
      throw new Error("missing " + name + "/ beside main.ts");
    }
  }
  mkdirSync(outputDir, { recursive: true });
  // Clear only what this program owns inside the output; never the output itself.
  for (const name of ["game", "screenshots", "dossier.json"]) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }
  const gameFiles = copyTree(join(root, "game"), join(outputDir, "game"));
  const shots = copyTree(join(root, "screenshots"), join(outputDir, "screenshots"));
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Glass Eel Hours handed in: " + gameFiles + " game files, " + shots +
    " screenshots, dossier.json (" + dossier.length + " bytes) -> " + outputDir);
}

main();
