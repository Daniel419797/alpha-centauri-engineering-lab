import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Release-record audit: keeps operations/handoff prose and EDID repair packets
// aligned with what was actually verified and published.
const cwd = process.cwd();
const failures = [];

function read(relative) {
  const full = path.join(cwd, relative);
  if (!existsSync(full)) {
    failures.push(`${relative}: file is missing`);
    return null;
  }
  return readFileSync(full, "utf8");
}

const operations = read("docs/operations.md");
if (operations !== null) {
  const lines = operations.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (/^\s*-\s+[^:\n]+:\s*$/.test(line)) {
      failures.push(`docs/operations.md:${index + 1}: unfilled template item "${line.trim()}"`);
    }
    if (/\b(?:TODO|TBD|FIXME)\b/.test(line)) {
      failures.push(`docs/operations.md:${index + 1}: unresolved placeholder`);
    }
  });
}

const handoff = read("docs/handoff.md");
if (handoff !== null) {
  if (/not deployed/i.test(handoff)) {
    failures.push("docs/handoff.md: still says the site is not deployed");
  }
  if (!/locally verified/i.test(handoff)) {
    failures.push("docs/handoff.md: completion state does not mention locally verified");
  }
  if (!/public mirror|github pages|gh-pages/i.test(handoff)) {
    failures.push("docs/handoff.md: completion state does not mention the public mirror");
  }
}

const repairsDir = path.join(cwd, ".edid", "repairs");
if (existsSync(repairsDir)) {
  for (const name of readdirSync(repairsDir).filter((file) => file.endsWith(".json")).sort()) {
    const relative = `.edid/repairs/${name}`;
    try {
      const packet = JSON.parse(readFileSync(path.join(repairsDir, name), "utf8"));
      if (String(packet.status ?? "").toLowerCase() === "open") {
        failures.push(`${relative}: repair packet is still marked open`);
      }
    } catch (error) {
      failures.push(`${relative}: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
    }
  }
}

const statePath = path.join(cwd, ".edid", "state.json");
if (existsSync(statePath)) {
  try {
    const state = JSON.parse(readFileSync(statePath, "utf8"));
    const packets = Array.isArray(state.repair_packets) ? state.repair_packets : [];
    for (const packet of packets) {
      if (String(packet.status ?? "").toLowerCase() === "open") {
        failures.push(`.edid/state.json: repair packet ${packet.id ?? "(unknown)"} is still open`);
      }
    }
  } catch (error) {
    failures.push(`.edid/state.json: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
}

if (failures.length > 0) {
  console.error(`docs records audit failed: ${failures.length} issue(s)`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log("docs records audit passed: operations filled, handoff current, no open repair packets");
