import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const boards = [
  ["01-signal-room.html", "01-signal-room.png"],
  ["02-specimen-atlas.html", "02-specimen-atlas.png"],
  ["03-hero-evolution.html", "03-hero-evolution.png"],
  ["04-overlord-calibration.html", "04-overlord-calibration.png"],
];

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
for (const [html, png] of boards) {
  const source = path.join(here, html);
  await page.goto(pathToFileURL(source).href, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images).map((img) => (img.complete ? null : new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      }))),
    );
  });
  await page.waitForTimeout(350);
  const out = path.join(here, png);
  await page.screenshot({ path: out, animations: "disabled" });
  console.log("saved", out);
}
await browser.close();
