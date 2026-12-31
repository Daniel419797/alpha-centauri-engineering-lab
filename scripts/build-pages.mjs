import { spawnSync } from "node:child_process";
import { cpSync, existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

// Builds the static GitHub Pages mirror into ./out, under the repository subpath.
// Kept as a script instead of inline env vars so it works in PowerShell, cmd and CI.
// Next empties its dist directory for the export build, so any existing build (the
// default .next, or a NEXT_DIST_DIR such as .next-verify) is renamed aside and
// restored around the export. That keeps `npm run build` -> `npm run build:pages`
// safe for a later `next start`, Playwright run or a running `next dev` server.
//
// With the default distDir (.next), Next writes the static export to ./out itself.
// With a custom NEXT_DIST_DIR, Next writes the export tree into that dist directory
// instead, so it is copied fresh into ./out before the previous build is restored.
const cwd = process.cwd();
const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");
const distDirName = process.env.NEXT_DIST_DIR?.trim() || ".next";
const distDir = path.resolve(cwd, distDirName);
const outDir = path.join(cwd, "out");
const usesDefaultDistDir = distDir === path.resolve(cwd, ".next");
const backupDir = path.join(cwd, `${distDirName}.server-backup`);
const env = {
  ...process.env,
  GITHUB_PAGES: "true",
};

let movedExisting = false;
if (existsSync(distDir)) {
  rmSync(backupDir, { recursive: true, force: true });
  renameSync(distDir, backupDir);
  movedExisting = true;
}

const restoreExisting = () => {
  if (!movedExisting) return;
  rmSync(distDir, { recursive: true, force: true });
  renameSync(backupDir, distDir);
  movedExisting = false;
};

let status = 1;
try {
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    stdio: "inherit",
    env,
  });
  status = result.status ?? 1;
  if (status === 0) {
    if (!usesDefaultDistDir) {
      rmSync(outDir, { recursive: true, force: true });
      cpSync(distDir, outDir, { recursive: true });
    }
    // GitHub Pages runs Jekyll by default, which strips directories that start with "_".
    // An empty .nojekyll file keeps Next's _next/ assets available.
    writeFileSync(path.join(outDir, ".nojekyll"), "");
  }
} finally {
  restoreExisting();
}

if (status !== 0) {
  process.exit(status);
}
