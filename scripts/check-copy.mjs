import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Guards the live copy against typographic em dashes (U+2014) and en dashes
// (U+2013). Release prose under docs/ is intentionally not scanned.
const roots = ["app", "components", "lib"];
const extensions = /\.(?:tsx?|css|mjs|js)$/;
const forbidden = /[\u2013\u2014]/;
const cwd = process.cwd();
const hits = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!extensions.test(entry.name)) continue;
    const lines = readFileSync(full, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (!forbidden.test(line)) return;
      const relative = path.relative(cwd, full).split(path.sep).join("/");
      const column = line.search(forbidden) + 1;
      hits.push(`${relative}:${index + 1}:${column}: ${line.trim().slice(0, 120)}`);
    });
  }
}

for (const root of roots) walk(path.join(cwd, root));

if (hits.length > 0) {
  console.error(`copy punctuation audit failed: found ${hits.length} em/en dash line(s)`);
  for (const hit of hits) console.error(`  ${hit}`);
  process.exit(1);
}

console.log("copy punctuation audit passed: no em/en dashes in app/, components/ or lib/");
