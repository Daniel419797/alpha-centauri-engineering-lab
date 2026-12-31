// Checks every outbound link in the catalogue and writes docs/research/link-check.json.
// Usage: node docs/research/check-links.mjs
// Bot-walled responses (401/403/429/999 or Cloudflare challenges) are recorded as
// "bot-walled" rather than failures: the page exists for a real browser session.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { entries, meta } from "./data/index.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outFile = path.join(here, "link-check.json");
const concurrency = Number(process.env.LINK_CONCURRENCY || 12);
const timeoutMs = Number(process.env.LINK_TIMEOUT_MS || 15000);

const allLinks = new Map();
const note = (url, where) => {
  if (!allLinks.has(url)) allLinks.set(url, new Set());
  allLinks.get(url).add(where);
};
for (const e of entries) for (const l of e.links) note(l.url, e.id);
for (const s of meta.sources) note(s.url, "source");
for (const g of meta.galleries) note(g.url, "gallery");

const urls = [...allLinks.keys()].sort();
console.log(`Checking ${urls.length} unique URLs (${entries.reduce((n, e) => n + e.links.length, 0)} entry links)...`);

const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "accept-language": "en-GB,en;q=0.9",
};

const BOT_WALL = new Set([401, 403, 429, 999, 451]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(url) {
  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: HEADERS,
        signal: controller.signal,
      });
      // Read only a small part of the body to complete the request cleanly, then discard.
      try {
        const reader = res.body?.getReader();
        if (reader) {
          await reader.read();
          await reader.cancel().catch(() => {});
        }
      } catch {}
      clearTimeout(timer);
      const status = res.status;
      const contentType = res.headers.get("content-type") || "";
      let state;
      if (status >= 200 && status < 400) state = "ok";
      else if (BOT_WALL.has(status)) state = "bot-walled";
      else if (status === 404 || status === 410) state = "not-found";
      else state = "unavailable";
      return {
        status,
        state,
        finalUrl: res.url || url,
        contentType: contentType.split(";")[0],
      };
    } catch (error) {
      clearTimeout(timer);
      lastError = error?.name === "AbortError" ? "timeout" : String(error?.cause?.code || error?.message || error);
      if (attempt === 1) await sleep(900);
    }
  }
  const transient = /ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNRESET|timeout/.test(lastError || "");
  return { status: 0, state: transient ? "network-error" : "error", finalUrl: url, error: lastError };
}

const results = {};
let cursor = 0;
let done = 0;
async function worker() {
  while (cursor < urls.length) {
    const url = urls[cursor++];
    const result = await probe(url);
    results[url] = { ...result, usedBy: [...allLinks.get(url)] };
    done++;
    const icon = result.state === "ok" ? "OK " : result.state === "bot-walled" ? "WALL" : "FAIL";
    console.log(`${String(done).padStart(3)}/${urls.length} ${icon} ${result.status || "-"} ${url}${result.error ? " (" + result.error + ")" : ""}`);
    await sleep(60);
  }
}
await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, urls.length)) }, worker));

const summary = {};
for (const r of Object.values(results)) summary[r.state] = (summary[r.state] || 0) + 1;
const payload = {
  checkedAt: new Date().toISOString(),
  summary: { urls: urls.length, ...summary },
  results: Object.fromEntries(Object.entries(results).sort(([a], [b]) => a.localeCompare(b))),
};
fs.writeFileSync(outFile, JSON.stringify(payload, null, 2) + "\n");
console.log("Saved", outFile, JSON.stringify(payload.summary));
