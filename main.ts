import { writeFileSync, mkdirSync, existsSync, statSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_TEXT =
  "BTC $39,600 at 00:00 UTC 8 Dec 2026: ETF redemptions plus Metaplanet/Trump Media collateral stress overwhelm the $40k Deribit put wall, forcing a flush toward the $38k long-liquidation cluster.";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const fallbackPath = "/output/entry.txt";

function isDir(p: string): boolean {
  try {
    return existsSync(p) && statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function pickTarget(): string {
  const fromEnvDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvDir) {
    return join(resolve(fromEnvDir), "entry.txt");
  }
  const fromEnvPath = process.env.OUTPUT_PATH;
  if (fromEnvPath) {
    return resolve(fromEnvPath);
  }
  const fromArg = process.argv[2];
  if (fromArg) {
    const resolved = resolve(fromArg);
    return isDir(resolved) ? join(resolved, "entry.txt") : resolved;
  }
  return fallbackPath;
}

function clearDirContents(dir: string): void {
  if (!isDir(dir)) return;
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function main(): void {
  let target = pickTarget();
  // Never write into the repo (script) directory: redirect into /output.
  if (target === scriptDir || target.startsWith(scriptDir + "/")) {
    target = fallbackPath;
  }
  const outDir = dirname(target);
  mkdirSync(outDir, { recursive: true });
  if (outDir === "/output") {
    clearDirContents(outDir);
  }
  writeFileSync(target, ENTRY_TEXT, "utf8");
}

main();
