import { expect, test } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const OUT_DIR = path.resolve("out");
const BASE_PATH = "/alpha-centauri-engineering-lab";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
};

function serveFile(res: http.ServerResponse, file: string, status = 200) {
  const body = fs.readFileSync(file);
  res.writeHead(status, {
    "content-type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "content-length": body.length,
  });
  res.end(body);
}

/**
 * Serves the exported `out/` folder the way GitHub Pages serves a project site:
 * every route and asset lives under /alpha-centauri-engineering-lab/.
 */
function resolvesOutside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative.startsWith("..") || path.isAbsolute(relative);
}

function startPagesServer(): Promise<{ server: http.Server; baseURL: string }> {
  const server = http.createServer((req, res) => {
    const rawPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    if (!rawPath.startsWith(BASE_PATH)) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not under the project base path");
      return;
    }

    const relative = rawPath.slice(BASE_PATH.length);
    if (relative === "" || relative === "/") {
      serveFile(res, path.join(OUT_DIR, "index.html"));
      return;
    }

    let fileCandidate: string;
    if (relative.endsWith("/")) {
      fileCandidate = path.join(OUT_DIR, relative, "index.html");
    } else {
      const direct = path.resolve(OUT_DIR, `.${relative}`);
      if (!resolvesOutside(OUT_DIR, direct) && fs.existsSync(direct) && fs.statSync(direct).isFile()) {
        serveFile(res, direct);
        return;
      }
      if (!path.extname(relative)) {
        res.writeHead(308, { location: `${BASE_PATH}${relative}/` });
        res.end();
        return;
      }
      fileCandidate = direct;
    }

    if (
      resolvesOutside(OUT_DIR, fileCandidate) ||
      !fs.existsSync(fileCandidate) ||
      fs.statSync(fileCandidate).isDirectory()
    ) {
      serveFile(res, path.join(OUT_DIR, "404.html"), 404);
      return;
    }
    serveFile(res, fileCandidate);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") throw new Error("No server address");
      resolve({ server, baseURL: `http://127.0.0.1:${address.port}${BASE_PATH}/` });
    });
  });
}

test("GitHub Pages export serves every route and asset under the project subpath", async ({
  page,
  request,
}) => {
  expect(fs.existsSync(path.join(OUT_DIR, "index.html")), "out/ missing — run npm run build:pages").toBe(true);
  expect(fs.existsSync(path.join(OUT_DIR, ".nojekyll")), ".nojekyll missing from out/").toBe(true);
  expect(fs.existsSync(path.join(OUT_DIR, "404.html")), "404.html missing from out/").toBe(true);

  const { server, baseURL } = await startPagesServer();
  try {
    const nojekyll = await request.get(`${baseURL}.nojekyll`);
    expect(nojekyll.status()).toBe(200);

    const routes: Array<{ path: string; text: string }> = [
      { path: "", text: "For the mind that takes" },
      { path: "signal/", text: "One thought" },
      { path: "atlas/", text: "It only ever does one small thing" },
      { path: "atlas/cpu/", text: "It only ever does one small thing" },
      { path: "overlord/", text: "The Overlord" },
      { path: "logbook/", text: "How this place" },
      { path: "proxima/", text: "You looked" },
    ];

    for (const route of routes) {
      const response = await request.get(`${baseURL}${route.path}`);
      expect(response.status(), route.path || "/").toBe(200);
      const html = await response.text();
      expect(html, route.path || "/").toContain(route.text);
      expect(html, `${route.path || "/"} should reference prefixed _next assets`).toContain(
        `${BASE_PATH}/_next/`,
      );
      expect(html, `${route.path || "/"} should not reference unprefixed _next assets`).not.toContain(
        '"/_next/',
      );
    }

    const missing = await request.get(`${baseURL}not-a-real-page/`);
    expect(missing.status()).toBe(404);

    // Drive the deployed export in a real browser and watch for missing assets.
    const failedResponses: string[] = [];
    const failedRequests: string[] = [];
    const externalRequests: string[] = [];
    const loadedAssets: string[] = [];
    page.on("response", (response) => {
      if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
      if (response.status() < 400) loadedAssets.push(response.url());
    });
    page.on("requestfailed", (req) => {
      const failure = req.failure()?.errorText ?? "";
      // Route prefetches are cancelled by the browser when the test jumps to another page.
      if (failure === "net::ERR_ABORTED") return;
      failedRequests.push(`${req.url()} ${failure}`);
    });
    page.on("request", (req) => {
      if (!req.url().startsWith(baseURL)) externalRequests.push(req.url());
    });

    await page.goto(baseURL);
    await expect(page.locator("#hero-title")).toContainText("For the mind that takes");
    await expect(page.locator(".stage-canvas canvas")).toBeVisible({ timeout: 30_000 });
    await expect(page.locator(".chapter-rail")).toBeVisible();
    await expect(page.locator(".telemetry-card")).toContainText("Illustrative values only");

    // The exported JS must be the current build, not a stale out/ folder: the
    // Full build view only exists in the hardware-realism build.
    await page.locator("#machine").scrollIntoViewIfNeeded();
    const fullBuild = page.getByRole("button", { name: "Full build" });
    await expect(fullBuild).toBeVisible({ timeout: 60_000 });
    await fullBuild.click();
    await expect(page.locator(".plate-caption")).toContainText("AC-01 showcase build");
    await expect(fullBuild).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Assembled" }).click();
    await expect(page.locator(".plate-caption")).toContainText("AC-01 concept board");

    await page.locator(".site-nav").getByRole("link", { name: "Signal Room" }).click();
    await expect(page).toHaveURL(/\/alpha-centauri-engineering-lab\/signal\/$/);
    await expect(page.locator("#signal-title")).toContainText("One thought");

    await page.goto(`${baseURL}atlas/cpu/`);
    await expect(page.locator("#atlas-title")).toHaveText("Central Processor");

    await page.goto(`${baseURL}logbook/`);
    await expect(page.locator(".logbook h1")).toContainText("How this place got built.");

    expect(loadedAssets.some((url) => /\/_next\/static\/css\/.+\.css$/.test(url))).toBe(true);
    expect(loadedAssets.some((url) => /\/_next\/static\/chunks\/.+\.js$/.test(url))).toBe(true);
    expect(
      loadedAssets.some((url) => /\/_next\/static\/media\/.+\.woff2$/.test(url)),
    ).toBe(true);
    expect(failedResponses).toEqual([]);
    expect(failedRequests).toEqual([]);
    expect(externalRequests).toEqual([]);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
