// Re-captures the live website screenshots used in the catalogue.
//
//   node docs/research/capture-references.mjs                 # all 54 live entries
//   node docs/research/capture-references.mjs --only style-minimalism,purpose-18-government
//   node docs/research/capture-references.mjs --list          # show live entries and URLs
//   node docs/research/capture-references.mjs --out docs/research/website-design-types --workers 3
//
// What this script does NOT do: the 13 filtercoffee.dev style-demo images and the 12 Ploy
// layout-example images are curated downloads, not live captures. Their source URLs are in
// docs/research/references-manifest.json (sections "demo" and "example"); after downloading
// them the published assets were normalised to JPEG (quality 82, max 1280 px wide).
//
// Notes from the original capture run (31 Dec 2026, Windows):
// - Use Playwright's bundled Chromium. An installed Chrome channel occasionally showed a
//   "Press space to play" screensaver/blank page after idle, which polluted screenshots.
// - Some sites sit behind Cloudflare or time out under automation (Aesop, Patreon, Duolingo,
//   Awwwards). Check capture-results.json and re-run individual ids later if needed.
// - The browser context looks like a normal desktop Chrome session at 1440 x 900, DPR 1.
//
// Requirements: `npm install` (the repo already depends on @playwright/test) and
// `npx playwright install chromium` if no bundled Chromium is found.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(here, "references-manifest.json"), "utf8"));

function parseArgs(argv) {
  const args = { out: path.join(here, "website-design-types"), workers: 3, retries: 2, only: null, list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list") args.list = true;
    else if (a === "--out") args.out = path.resolve(argv[++i]);
    else if (a === "--workers") args.workers = Math.max(1, Number(argv[++i]) || 1);
    else if (a === "--retries") args.retries = Math.max(0, Number(argv[++i]) || 0);
    else if (a === "--only") args.only = new Set(String(argv[++i]).split(",").map((s) => s.trim()).filter(Boolean));
    else if (a === "--executable") args.executable = argv[++i];
    else if (a === "--help" || a === "-h") {
      console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(0, 22).join("\n"));
      process.exit(0);
    } else {
      console.warn("Unknown argument:", a);
    }
  }
  return args;
}

function findBundledChromium() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE);
  const roots = [];
  if (process.platform === "win32") {
    roots.push(path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "ms-playwright"));
  } else if (process.platform === "darwin") {
    roots.push(path.join(os.homedir(), "Library", "Caches", "ms-playwright"));
  } else {
    roots.push(path.join(os.homedir(), ".cache", "ms-playwright"));
  }
  for (const root of roots) {
    let dirs = [];
    try {
      dirs = fs.readdirSync(root).filter((d) => d.startsWith("chromium-")).sort().reverse();
    } catch {}
    for (const d of dirs) {
      if (process.platform === "win32") candidates.push(path.join(root, d, "chrome-win64", "chrome.exe"));
      else if (process.platform === "darwin") candidates.push(path.join(root, d, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
      else candidates.push(path.join(root, d, "chrome-linux", "chrome"));
    }
  }
  return candidates.find((p) => p && fs.existsSync(p));
}

const args = parseArgs(process.argv.slice(2));
const items = manifest.live.filter((item) => !args.only || args.only.has(item.id));

if (args.list) {
  for (const item of manifest.live) console.log(`${item.id.padEnd(30)} ${item.url}`);
  console.log(`\n${manifest.live.length} live entries; ${manifest.demo.length} style demos; ${manifest.example.length} layout examples.`);
  process.exit(0);
}
if (!items.length) {
  console.error("No live entries matched --only. Use --list to see ids.");
  process.exit(1);
}

fs.mkdirSync(args.out, { recursive: true });

const executablePath = args.executable || findBundledChromium();
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
  args: [
    "--disable-extensions",
    "--disable-component-extensions-with-background-pages",
    "--disable-sync",
    "--no-first-run",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-blink-features=AutomationControlled",
  ],
});
console.log(executablePath ? `Chromium: ${executablePath}` : "Chromium: Playwright default build");

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  locale: "en-US",
  timezoneId: "America/New_York",
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
});

const cookieSelectors = [
  "#onetrust-accept-btn-handler",
  "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll",
  "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAllCookies",
  "button:has-text('Accept all')",
  "button:has-text('Accept All')",
  "button:has-text('Allow all')",
  "button:has-text('Allow all cookies')",
  "button:has-text('Accept cookies')",
  "button:has-text('I Accept')",
  "button:has-text('I agree')",
  "button:has-text('Got it')",
];

async function dismissCookies(page) {
  for (const sel of cookieSelectors) {
    try {
      const loc = page.locator(sel).first();
      if (await loc.isVisible({ timeout: 150 })) {
        await loc.click({ timeout: 1200 }).catch(() => {});
        await page.waitForTimeout(600);
        return sel;
      }
    } catch {}
  }
  return null;
}

async function captureOnce(item) {
  const page = await context.newPage();
  const file = path.join(args.out, item.image);
  try {
    await page.goto(item.url, { waitUntil: "domcontentloaded", timeout: 40000 });
    await page.waitForTimeout(item.wait ?? 4200);
    const clicked = await dismissCookies(page);
    await page.mouse.move(720, 450);
    await page.waitForTimeout(300);
    const title = (await page.title()).trim();
    const finalUrl = page.url();
    if (finalUrl.startsWith("chrome-error://")) throw new Error("browser error page");
    await page.screenshot({ path: file, type: "jpeg", quality: 82, timeout: 25000, animations: "disabled" });
    return { status: "ok", title: title.slice(0, 120), finalUrl, clicked: clicked || "" };
  } catch (error) {
    return { status: "failed", error: String(error?.message || error).replace(/\s+/g, " ").slice(0, 220) };
  } finally {
    await page.close().catch(() => {});
  }
}

const results = [];
let cursor = 0;
let done = 0;
async function worker() {
  while (cursor < items.length) {
    const item = items[cursor++];
    let result;
    for (let attempt = 1; attempt <= args.retries + 1; attempt++) {
      result = await captureOnce(item);
      if (result.status === "ok") break;
      if (attempt <= args.retries) await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
    results.push({ id: item.id, url: item.url, image: item.image, ...result });
    done++;
    console.log(
      `${String(done).padStart(2)}/${items.length} ${result.status === "ok" ? "OK  " : "FAIL"} ${item.id}${result.title ? " — " + result.title : ""}${result.error ? " — " + result.error : ""}`,
    );
  }
}

await Promise.all(Array.from({ length: Math.min(args.workers, items.length) }, worker));
await browser.close();

const reportPath = path.join(args.out, "capture-results.json");
fs.writeFileSync(
  reportPath,
  JSON.stringify(
    {
      capturedAt: new Date().toISOString(),
      viewport: "1440x900",
      browser: executablePath || "playwright-default",
      results: results.sort((a, b) => a.id.localeCompare(b.id)),
    },
    null,
    2,
  ) + "\n",
);
const failed = results.filter((r) => r.status !== "ok");
console.log(`\nSaved ${results.length - failed.length}/${results.length} to ${args.out}; report: ${reportPath}`);
if (failed.length) process.exitCode = 2;
