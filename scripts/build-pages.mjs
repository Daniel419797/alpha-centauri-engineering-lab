import { spawnSync } from "node:child_process";
import { existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

// Builds the static GitHub Pages mirror into ./out, under the repository subpath.
// Kept as a script instead of inline env vars so it works in PowerShell, cmd and CI.
// Next only emits ./out reliably with the default .next build directory, so the
// existing .next (e.g. a production server build) is set aside and restored around
// the export build. That keeps `npm run build:pages` safe to run between
// `npm run build` and `next start` or Playwright.
const cwd = process.cwd();
const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");
const nextDir = path.join(cwd, ".next");
const backupDir = path.join(cwd, ".next.server-backup");
const env = {
  ...process.env,
  GITHUB_PAGES: "true",
};

let movedExisting = false;
if (existsSync(nextDir) && !process.env.NEXT_DIST_DIR) {
  rmSync(backupDir, { recursive: true, force: true });
  renameSync(nextDir, backupDir);
  movedExisting = true;
}

const restoreExisting = () => {
  if (!movedExisting) return;
  rmSync(nextDir, { recursive: true, force: true });
  renameSync(backupDir, nextDir);
  movedExisting = false;
};

let status = 1;
try {
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    stdio: "inherit",
    env,
  });
  status = result.status ?? 1;
} finally {
  restoreExisting();
}

if (status !== 0) {
  process.exit(status);
}

// GitHub Pages runs Jekyll by default, which strips directories that start with "_".
// An empty .nojekyll file keeps Next's _next/ assets available.
writeFileSync(path.join(cwd, "out", ".nojekyll"), "");
