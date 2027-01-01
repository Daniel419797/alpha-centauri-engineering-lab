import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SHOTS_DIR = path.resolve("test-results", "visual");

async function shot(page: Page, name: string, target?: Locator) {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  const file = path.join(SHOTS_DIR, `${name}.png`);
  if (target) {
    await target.screenshot({ path: file, animations: "disabled" });
  } else {
    await page.screenshot({ path: file, animations: "disabled" });
  }
}

function trackPage(page: Page) {
  const errors: string[] = [];
  const externalRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith("http://127.0.0.1:3100") && !url.startsWith("data:") && !url.startsWith("blob:")) {
      externalRequests.push(url);
    }
  });
  return { errors, externalRequests };
}

async function revealSection(page: Page, rootSelector: string) {
  const target = page.locator(rootSelector).first();
  await target.scrollIntoViewIfNeeded();
  const reveals = page.locator(`${rootSelector} .reveal`);
  const count = await reveals.count();
  for (let index = 0; index < count; index += 1) {
    await expect(reveals.nth(index)).toHaveClass(/is-visible/);
  }
  await page.waitForTimeout(250);
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

async function setRange(locator: Locator, value: number) {
  await locator.evaluate((element, next) => {
    const input = element as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, String(next));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

async function storageValue<T>(page: Page, key: string): Promise<T | null> {
  return page.evaluate((storageKey) => {
    const raw = window.localStorage.getItem(`alpha-centauri:v2:${storageKey}`);
    return raw ? (JSON.parse(raw) as unknown) : null;
  }, key) as Promise<T | null>;
}

// ---------------------------------------------------------------------------
// The Signal Room
// ---------------------------------------------------------------------------

test("signal room plays, scrubs, completes and remembers its place", async ({ page }) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/signal");

  await expect(page.locator("#signal-title")).toContainText("One thought");
  await expect(page.locator(".signal-chapter-btn")).toHaveCount(5);
  await expect(page.locator(".signal-stage canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".signal-scene-loading")).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator(".signal-stage-topbar")).toContainText("Chapter 01 / 05");
  await expect(page.locator(".signal-stage-topbar")).toContainText("Simulated · 22 sec");
  await expect(page.locator(".signal-chapters .signal-chapter-btn").first()).toHaveAttribute(
    "aria-current",
    "step",
  );
  await expect(page.locator(".signal-caption")).toContainText("A keypress lands at the edge");
  await expect(page.locator(".signal-mode")).toContainText("Paused · simulated");
  await shot(page, "obs-01-signal-room");

  // Chapter buttons jump directly to a chapter and update the live caption.
  await page.locator(".signal-chapter-btn").filter({ hasText: "Fetch" }).click();
  await expect(page.locator(".signal-caption")).toContainText("The processor wakes");
  await expect(page.locator(".signal-stage-topbar")).toContainText("Chapter 02 / 05");
  await expect(page.locator(".signal-time")).toContainText("00:04");
  await expect(page.locator(".signal-chapters li").nth(1)).toHaveClass(/is-active/);

  // Scrubbing the timeline moves both the chapter and the clock.
  await setRange(page.locator(".signal-range"), 14500);
  await expect(page.locator(".signal-stage-topbar")).toContainText("Chapter 04 / 05");
  await expect(page.locator(".signal-stage-topbar")).toContainText("Persist");
  await expect(page.locator(".signal-caption")).toContainText("written to NVMe storage");
  await expect(page.locator(".signal-time")).toContainText("00:14");
  await expect(page.locator(".signal-range")).toHaveAttribute(
    "aria-valuetext",
    /chapter 04, Persist/,
  );

  // Play advances the simulated clock; pause stops it.
  await page.locator(".signal-play").click();
  await expect(page.locator(".signal-play")).toHaveAttribute("aria-label", "Pause simulated signal");
  await expect(page.locator(".signal-stage-topbar")).toContainText("Routing · simulated");
  await expect
    .poll(async () => (await page.locator(".signal-time").innerText()).trim())
    .not.toContain("00:14");
  await page.locator(".signal-play").click();
  await expect(page.locator(".signal-play")).toHaveAttribute("aria-label", "Play simulated signal");

  // Running to the end completes the journey and offers a replay.
  await setRange(page.locator(".signal-range"), 21900);
  await expect(page.locator(".signal-stage-topbar")).toContainText("Reply");
  await page.locator(".signal-play").click();
  await expect(page.locator(".signal-mode")).toContainText("Complete · simulated", {
    timeout: 5000,
  });
  await expect(page.locator(".signal-result-ok")).toContainText("Signal received");
  await expect(page.locator(".signal-result-ok")).toContainText("the curiosity is real");
  await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
  await expect(page.locator(".signal-stage-topbar")).toContainText("Signal received · simulated");

  const saved = await storageValue<{ chapter: number; furthest: number; completed: boolean }>(
    page,
    "signal",
  );
  expect(saved).toMatchObject({ chapter: 4, furthest: 4, completed: true });
  await shot(page, "obs-02-signal-complete");

  // Reloading restores the completed chapter from localStorage.
  await page.reload();
  await expect(page.locator("#signal-title")).toContainText("One thought");
  await expect(page.locator(".signal-chapters li").nth(4)).toHaveClass(/is-active/);
  await expect(page.locator(".signal-result-ok")).toBeVisible();
  await expect(page.locator(".signal-mode")).toContainText("Complete · simulated");

  await expect(page.locator(".signal-next a")).toHaveAttribute("href", "/overlord");
  await expect(page.locator(".signal-next a")).toContainText("The Overlord's Calibration");

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("signal room shows its schematic fallback when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      ...args: unknown[]
    ) {
      if (contextId === "webgl" || contextId === "webgl2" || contextId === "experimental-webgl") {
        return null;
      }
      return (original as (...params: unknown[]) => unknown).call(this, contextId, ...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });

  await page.goto("/signal");
  await expect(page.locator("[data-testid='signal-fallback']")).toBeVisible();
  await expect(page.locator(".signal-stage canvas")).toHaveCount(0);
  await expect(page.locator(".signal-stage-topbar")).toContainText("Schematic mode");
  await expect(page.locator(".signal-fallback-node.is-current")).toContainText("Arrival");

  await page.locator(".signal-chapter-btn").filter({ hasText: "Route" }).click();
  await expect(page.locator(".signal-fallback-node.is-current")).toContainText("Route");
  await expect(page.locator(".signal-fallback-node.is-current")).toContainText(/System memory/i);
  await expect(page.locator(".signal-caption")).toContainText("Memory answers with the working set");
  await expect(page.locator(".signal-fallback-board-tag")).toContainText(/not telemetry/i);
  await shot(page, "obs-03-signal-fallback");
});

// ---------------------------------------------------------------------------
// Specimen Atlas
// ---------------------------------------------------------------------------

test("specimen atlas deep-links, turns with arrow keys, prints and handles unknown plates", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/atlas");

  await expect(page.locator("#atlas-title")).toHaveText("Central Processor");
  await expect(page.locator(".atlas")).toHaveAttribute("data-part", "cpu");
  await expect(page.locator(".atlas-plate-list a")).toHaveCount(6);
  await expect(page.locator(".strip-card")).toHaveCount(6);
  await expect(page.locator(".atlas-plate-list a[aria-current='page']")).toContainText(
    "Central Processor",
  );
  await expect(page.locator(".field-card-note")).toContainText(
    "It only ever does one small thing at a time, very quickly.",
  );
  await expect(page.locator(".field-card-sign")).toHaveText("Daniel · note 01");
  await expect(page.locator(".atlas-meta")).toContainText("LGA-style · FC-LGA / 01");

  // Arrow keys turn the plates with wrap-around at both ends.
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/\/atlas\/memory$/);
  await expect(page.locator("#atlas-title")).toHaveText("System Memory");
  await expect(page.locator(".field-card-sign")).toHaveText("Daniel · note 02");

  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/\/atlas\/cpu$/);
  await expect(page.locator("#atlas-title")).toHaveText("Central Processor");
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/\/atlas\/power$/);
  await expect(page.locator("#atlas-title")).toHaveText("Power Delivery");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/\/atlas\/cpu$/);
  await expect(page.locator("#atlas-title")).toHaveText("Central Processor");

  // Deep link straight to a plate and use the plate list.
  await page.goto("/atlas/memory");
  await expect(page.locator("#atlas-title")).toHaveText("System Memory");
  await expect(page.locator(".atlas-plate-list a[aria-current='page']")).toContainText(
    "System Memory",
  );
  await expect(page.locator(".atlas-plate-list a")).toHaveCount(6);
  await page.locator(".atlas-plate-list a").filter({ hasText: "NVMe Storage" }).click();
  await expect(page).toHaveURL(/\/atlas\/storage$/);
  await expect(page.locator("#atlas-title")).toHaveText("NVMe Storage");
  await expect(page.locator(".atlas-nav-next")).toHaveAttribute("href", "/atlas/fabric");
  await expect(page.locator(".atlas-nav-prev")).toHaveAttribute("href", "/atlas/memory");
  await shot(page, "obs-04-atlas-storage");

  // Print button hands off to window.print(); print media keeps only the plate.
  await page.evaluate(() => {
    const host = window as unknown as { __printCalls?: number };
    host.__printCalls = 0;
    window.print = () => {
      host.__printCalls = (host.__printCalls ?? 0) + 1;
    };
  });
  await page.getByRole("button", { name: "Print this plate" }).click();
  expect(
    await page.evaluate(() => (window as unknown as { __printCalls?: number }).__printCalls),
  ).toBe(1);

  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".atlas-side")).toBeHidden();
  await expect(page.locator(".atlas-filmstrip")).toBeHidden();
  await expect(page.locator(".atlas-actions")).toBeHidden();
  await expect(page.locator(".atlas-main")).toBeVisible();
  await expect(page.locator(".atlas-art")).toBeVisible();
  await expect(page.locator(".field-card")).toBeVisible();
  await page.emulateMedia({ media: "screen" });

  // Unknown plates return a real 404 with a way back.
  const response = await page.goto("/atlas/not-a-part");
  expect(response?.status()).toBe(404);
  await expect(page.locator(".notfound h1")).toContainText("no page here.");
  await expect(page.getByRole("link", { name: /Back to the start/i })).toHaveAttribute(
    "href",
    "/",
  );
  await expect(page.getByRole("link", { name: "Open the Specimen Atlas" })).toHaveAttribute(
    "href",
    "/atlas",
  );

  // Navigating to a missing plate logs the expected 404 resource entry; nothing else may fail.
  expect(errors).toHaveLength(1);
  expect(errors[0]).toContain("404 (Not Found)");
  expect(externalRequests).toEqual([]);
});

// ---------------------------------------------------------------------------
// The Overlord's Calibration
// ---------------------------------------------------------------------------

test("the Overlord's Calibration unlocks a persistent printable certificate", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/overlord");

  await expect(page.locator("#cal-title")).toContainText("The Overlord's Calibration.");
  await expect(page.locator(".cal-locked")).toBeVisible();
  await expect(page.locator(".cal-progress strong")).toHaveText("0 / 3");
  const clock = page.getByLabel("Processor clock frequency");
  const fabric = page.getByLabel("Chipset fabric balance");
  const sealButton = page.locator(".cal-seal-btn");
  await expect(clock).toHaveValue("58");
  await expect(fabric).toHaveValue("34");
  await expect(sealButton).toBeDisabled();
  await expect(sealButton).toHaveAttribute(
    "aria-label",
    "Seal the schema: tune both instruments first",
  );

  // A value outside the target band does not align the clock.
  await setRange(clock, 60);
  await expect(page.locator(".dial-row").nth(0).locator(".dial-done")).toContainText("12 MHz off");
  await expect(page.locator(".cal-progress strong")).toHaveText("0 / 3");

  // 70–74 MHz is in tune; the slider locks once aligned.
  await setRange(clock, 70);
  await expect(page.locator(".dial-row").nth(0)).toHaveClass(/done/);
  await expect(page.locator(".dial-row").nth(0).locator(".dial-done")).toContainText(/in tune/i);
  await expect(clock).toBeDisabled();
  await expect(page.locator(".cal-progress strong")).toHaveText("1 / 3");

  // 47–53% balances the fabric; only then does the wax seal arm.
  await setRange(fabric, 50);
  await expect(page.locator(".dial-row").nth(1)).toHaveClass(/done/);
  await expect(page.locator(".dial-row").nth(1).locator(".dial-done")).toContainText(/balanced/i);
  await expect(fabric).toBeDisabled();
  await expect(page.locator(".cal-progress strong")).toHaveText("2 / 3");
  await expect(sealButton).toBeEnabled();
  await expect(sealButton).toHaveAttribute("aria-label", "Press and hold to seal the schema");
  await shot(page, "obs-05-calibration-armed");

  // Releasing early leaves the wax soft.
  await sealButton.scrollIntoViewIfNeeded();
  const box = await sealButton.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(220);
  await page.mouse.up();
  await expect(page.locator(".cal-seal-msg")).toContainText(
    "Not yet. Keep holding until the wax gives way.",
  );
  await expect(page.locator(".certificate")).toHaveCount(0);
  await expect(page.locator(".cal-progress strong")).toHaveText("2 / 3");

  // Holding the wax seal for ~700ms issues the certificate.
  await page.mouse.down();
  await page.waitForTimeout(950);
  await page.mouse.up();
  await expect(page.locator(".certificate")).toBeVisible();
  await expect(page.locator(".cal-progress strong")).toHaveText("3 / 3");
  await expect(page.locator(".dial-row").nth(2)).toHaveClass(/done/);
  await expect(sealButton).toBeDisabled();
  await expect(sealButton).toHaveAttribute("aria-label", "Schema sealed");
  await expect(page.locator(".cal-issued")).toContainText(/Certificate issued · AC-2026-1225/i);
  await expect(page.locator(".certificate .cert-kicker")).toHaveText(
    "Certificate of Schematic Excellence",
  );
  await expect(page.locator(".certificate h2")).toHaveText("Schema Overlord");
  await expect(page.locator(".cert-name")).toHaveText("Jeffrey Agadia");
  await expect(page.locator(".cert-desc")).toContainText("For taking things apart");
  await expect(page.locator(".cert-sign .sig")).toHaveText("Daniel");
  await expect(page.locator(".wax-seal")).toHaveText("α");
  await expect(page.locator(".cert-number")).toContainText(
    /Certificate no\. AC-2026-1225 · Christmas Day, 2026/i,
  );
  await expect(page.locator(".cal-issued-note a")).toHaveAttribute("href", "/logbook");
  const saved = await storageValue<{
    clock: boolean;
    fabric: boolean;
    schema: boolean;
    completed: boolean;
    certificateId?: string;
  }>(page, "calibration");
  expect(saved).toMatchObject({
    clock: true,
    fabric: true,
    schema: true,
    completed: true,
    certificateId: "AC-2026-1225",
  });
  await shot(page, "obs-06-certificate");

  // Print certificate calls window.print().
  await page.evaluate(() => {
    const host = window as unknown as { __printCalls?: number };
    host.__printCalls = 0;
    window.print = () => {
      host.__printCalls = (host.__printCalls ?? 0) + 1;
    };
  });
  await page.getByRole("button", { name: "Print certificate" }).click();
  expect(
    await page.evaluate(() => (window as unknown as { __printCalls?: number }).__printCalls),
  ).toBe(1);

  // The certificate survives a reload.
  await page.reload();
  await expect(page.locator(".certificate")).toBeVisible();
  await expect(page.locator(".cal-progress strong")).toHaveText("3 / 3");
  await expect(page.locator(".cal-seal-btn")).toHaveAttribute("aria-label", "Schema sealed");

  // Start over clears local progress and returns to the locked preview.
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.locator(".certificate")).toHaveCount(0);
  await expect(page.locator(".cal-locked")).toBeVisible();
  await expect(page.locator(".cal-progress strong")).toHaveText("0 / 3");
  await expect(page.getByLabel("Processor clock frequency")).toHaveValue("58");
  await expect(page.getByLabel("Processor clock frequency")).toBeEnabled();
  await expect(page.getByLabel("Chipset fabric balance")).toHaveValue("34");
  await expect(page.locator(".cal-seal-btn")).toBeDisabled();
  expect(await storageValue(page, "calibration")).toBeNull();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

// ---------------------------------------------------------------------------
// Logbook, Proxima and footer links
// ---------------------------------------------------------------------------

test("logbook, hidden Proxima and footer links connect the observatory", async ({ page }) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/logbook");

  await expect(page.locator(".logbook h1")).toHaveText("How this place got built.");
  await expect(page.locator(".log-entry")).toHaveCount(6);
  await expect(page.locator(".logbook-facts dt")).toHaveCount(6);
  await expect(page.locator(".log-entry h2").first()).toHaveText(
    "Something worth taking apart.",
  );
  await expect(page.locator(".log-visit")).toHaveCount(5);
  await expect(page.locator(".log-visit").nth(0)).toHaveAttribute("href", "/");
  await expect(page.locator(".log-visit").nth(1)).toHaveAttribute("href", "/#machine");
  await expect(page.locator(".log-visit").nth(2)).toHaveAttribute("href", "/signal");
  await expect(page.locator(".log-visit").nth(3)).toHaveAttribute("href", "/atlas");
  await expect(page.locator(".log-visit").nth(4)).toHaveAttribute("href", "/overlord");
  await expect(page.locator(".logbook-end-actions a").first()).toHaveAttribute(
    "href",
    "/overlord",
  );
  await shot(page, "obs-07-logbook");

  await page.goto("/proxima");
  await expect(page.locator("#proxima-title")).toHaveText("You looked up.");
  await expect(page.locator(".proxima-chart svg")).toHaveCount(1);
  await expect(page.getByRole("img", { name: /Illustrative star chart/ })).toBeVisible();
  await expect(page.locator(".proxima-facts dd")).toHaveCount(4);
  await expect(page.locator(".proxima-facts")).toContainText("4.2465 light-years");
  await expect(page.locator(".proxima-note blockquote")).toContainText(/keep looking up/i);
  await expect(page.locator(".proxima-return")).toHaveCount(0);

  const ping = page.locator(".proxima-ping");
  await expect(ping).toHaveAccessibleName("Send a pretend ping");
  await ping.click();
  await expect(ping).toBeDisabled();
  await expect(ping).toContainText("A pretend ping drifts outward…");
  await expect(page.locator(".proxima-ping-ring")).toHaveCount(1);
  await expect(page.locator(".proxima-ping-note")).toContainText("Imaginary photons only");
  await expect(page.locator(".proxima-ping-note")).toContainText("4.25 years");
  expect(await storageValue(page, "proxima")).toEqual({ visited: true });
  await shot(page, "obs-08-proxima");

  await page.reload();
  await expect(page.locator(".proxima-return")).toContainText("Welcome back.");

  // Footer star map reaches the hidden page; ambient sound is off by default.
  await page.goto("/");
  const footer = page.locator(".site-footer");
  await footer.scrollIntoViewIfNeeded();
  const proximaStar = page.getByRole("link", { name: /Proxima · a nearer star/ });
  await expect(proximaStar).toBeVisible();
  await expect(proximaStar).toHaveAttribute("href", "/proxima");
  await expect(footer).toContainText("AC-2026-1225");
  await expect(footer).toContainText(/one of one/i);

  const ambient = page.locator(".ambient-toggle");
  await expect(ambient).toHaveAttribute("aria-pressed", "false");
  await expect(ambient).toContainText("Off · press to listen");
  await ambient.click();
  await expect(ambient).toHaveAttribute("aria-pressed", "true");
  await expect(ambient).toContainText("On · fan hum and relay clicks");
  await ambient.click();
  await expect(ambient).toHaveAttribute("aria-pressed", "false");

  await proximaStar.click();
  await expect(page).toHaveURL(/\/proxima$/);
  await expect(page.locator("#proxima-title")).toHaveText("You looked up.");

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

// ---------------------------------------------------------------------------
// Homepage 2.0: handoff, tour, chapter rail, console, note ceremony
// ---------------------------------------------------------------------------

test("hero hands off to the workbench and the guided tour walks all six stops", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/");

  await expect(page.locator(".hero-tease")).toBeVisible();
  await expect(page.locator(".stage-canvas canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".stage-canvas canvas")).toHaveCount(1);
  await expect(page.locator(".hero-tease-frame canvas")).toHaveCount(0);
  await expect(page.locator(".hero-tease-marker-b")).toContainText(/system memory/i);
  await expect(page.locator(".hero-tease-fig")).toContainText("AC-01 · live 3D concept board");
  await expect(page.locator(".hero-tease-fig")).toContainText("Illustrative simulation");
  await expect(page.locator(".hero-meta")).toContainText("Alpha Centauri · Engineering Division");
  await expect(page.locator(".telemetry-card")).toBeVisible();
  await expect(page.locator(".telemetry-card")).toContainText("Ready");
  await expect(page.locator(".telemetry-card")).toContainText("Illustrative values only");
  await expect(page.locator(".telemetry-card .status-dot")).toHaveCount(0);
  await expect(page.locator("#signal-room .interlude-quote-text")).toContainText(
    "Every answer starts as a single signal.",
  );
  await expect(page.locator("#signal-room .blueprint-chip")).toHaveCount(6);
  await expect(page.locator("#signal-room .blueprint-chip").nth(0)).toHaveAttribute(
    "href",
    "/atlas/cpu",
  );
  await expect(page.locator("#signal-room .chapter-next a")).toHaveAttribute("href", "#console");
  await shot(page, "obs-09-home-hero");

  // Open the workbench: cinematic handoff, hash updated, stage wakes.
  // Both handoff classes are intentionally brief, so observe them instead of racing them.
  await page.evaluate(() => {
    const host = window as unknown as { __handoffSaw?: { hero: boolean; stage: boolean } };
    const saw = { hero: false, stage: false };
    host.__handoffSaw = saw;
    const watch = (selector: string, className: string, key: "hero" | "stage") => {
      const element = document.querySelector(selector);
      if (!element) return;
      if (element.classList.contains(className)) saw[key] = true;
      new MutationObserver(() => {
        if (element.classList.contains(className)) saw[key] = true;
      }).observe(element, { attributes: true, attributeFilter: ["class"] });
    };
    watch(".hero", "is-handoff", "hero");
    watch(".workbench-stage", "is-receiving", "stage");
  });
  await page.getByRole("link", { name: /Open the workbench/i }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __handoffSaw?: { hero: boolean; stage: boolean } })
            .__handoffSaw,
      ),
    )
    .toEqual({ hero: true, stage: true });
  await expect(page).toHaveURL(/#machine$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
    .toBeGreaterThan(400);

  // Guided six-stop tour.
  const startTour = page.locator(".tour-start-btn");
  await startTour.scrollIntoViewIfNeeded();
  await startTour.click();
  const tour = page.locator(".tour-bar");
  await expect(tour).toBeVisible();
  await expect(tour).toContainText(/Guided tour/i);
  await expect(tour).toContainText(/stop 1 of 6/i);
  await expect(tour.locator(".tour-title")).toContainText("Processor");
  await expect(tour.locator(".tour-title")).toContainText("instruction execution");
  await expect(page.locator(".part-chips")).toHaveClass(/is-touring/);
  await expect(page.locator(".plate-caption")).toContainText(/Guided tour/i);
  await expect(page.locator("#inspector-name")).toHaveText("Processor");
  await expect(page.locator(".part-chip.is-focused")).toHaveCount(1);
  await expect(tour.getByRole("button", { name: "Back" })).toBeDisabled();
  await shot(page, "obs-10-workbench-tour");

  await tour.getByRole("button", { name: "Next stop" }).click();
  await expect(tour).toContainText(/stop 2 of 6/i);
  await expect(tour.locator(".tour-title")).toContainText("System memory");
  await expect(page.locator("#inspector-name")).toHaveText("System memory");

  for (let stop = 3; stop <= 6; stop += 1) {
    await tour.getByRole("button", { name: "Next stop" }).click();
    await expect(tour).toContainText(new RegExp(`stop ${stop} of 6`, "i"));
  }
  await expect(tour.locator(".tour-title")).toContainText("Power delivery");
  await expect(tour.locator(".tour-title")).toContainText("regulated energy");
  await expect(page.locator("#inspector-name")).toHaveText("Power delivery");

  await tour.getByRole("button", { name: "Finish tour" }).click();
  await expect(tour).toHaveCount(0);
  await expect(startTour).toBeFocused();
  await expect(page.locator(".part-chips")).not.toHaveClass(/is-touring/);
  await expect(page.locator(".plate-caption")).toContainText(/Illustrative simulation/i);

  // The bottom glass dock holds all seven chapters and the view controls. It is
  // fixed to the viewport, clear of the docked stage, and updates its active chapter.
  const rail = page.locator(".chapter-rail");
  await expect(rail).toBeVisible();
  await expect(rail.locator(".dock-chapters li")).toHaveCount(7);
  await expect(rail.locator(".dock-chapters a[href='/atlas']")).toContainText("Atlas");
  await expect(rail.locator(".dock-progress-fill")).toHaveCount(1);
  const dockView = rail.locator(".dock-view");
  await expect(dockView.getByRole("group", { name: "Machine view" })).toBeVisible();
  await expect(dockView.locator(".segmented button")).toHaveCount(3);
  await expect(dockView.getByRole("button", { name: "Assembled" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(dockView.getByRole("button", { name: "Reset view" })).toBeEnabled();

  // Scroll the stage to a fixed docked position and compare it with the dock.
  await page.locator("#machine .workbench-stage").evaluate((node) => {
    const top = node.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, top - 180));
  });
  await expect(page.locator(".journey")).toHaveAttribute("data-docked", "true");
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
  const dockLayout = await page.evaluate(() => {
    const stage = document.querySelector("#machine .workbench-stage")!.getBoundingClientRect();
    const dock = document.querySelector(".chapter-rail")!.getBoundingClientRect();
    return {
      viewportHeight: window.innerHeight,
      stageBottom: stage.bottom,
      dockTop: dock.top,
      dockBottom: dock.bottom,
      dockLeft: dock.left,
      dockRight: dock.right,
      viewportWidth: window.innerWidth,
    };
  });
  expect(Math.abs(dockLayout.dockBottom - dockLayout.viewportHeight)).toBeLessThanOrEqual(24);
  expect(dockLayout.dockLeft).toBeGreaterThanOrEqual(0);
  expect(dockLayout.dockRight).toBeLessThanOrEqual(dockLayout.viewportWidth + 1);
  expect(
    dockLayout.stageBottom,
    "the fixed dock must leave the docked workbench stage clear",
  ).toBeLessThanOrEqual(dockLayout.dockTop);

  // Dock view controls drive the same machine state as before.
  await dockView.getByRole("button", { name: "Exploded" }).click();
  await expect(dockView.getByRole("button", { name: "Exploded" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".plate-caption")).toContainText("Exploded");
  await dockView.getByRole("button", { name: "Reset view" }).click();
  await expect(dockView.getByRole("button", { name: "Exploded" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await dockView.getByRole("button", { name: "Assembled" }).click();
  await expect(dockView.getByRole("button", { name: "Assembled" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await rail.locator("a[href='#console']").click();
  await expect(page).toHaveURL(/#console$/);
  await expect(rail.locator("a[href='#console']")).toHaveAttribute("aria-current", "location");
  await revealSection(page, "#console");
  await expect(page.locator("#console-title")).toBeVisible();

  // Next-chapter hand-offs on the homepage.
  await expect(page.locator("#console .chapter-next a")).toHaveAttribute("href", "#note");
  await expect(page.locator("#console .chapter-next a")).toContainText("A note from Daniel");
  await revealSection(page, "#note");
  await expect(rail.locator("a[href='#note']")).toHaveAttribute("aria-current", "location");
  await expect(page.locator("#calibration a.btn-primary")).toHaveAttribute("href", "/overlord");
  await expect(page.locator("#calibration .post-note-alt")).toHaveAttribute("href", "/logbook");

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("the Orbital Workshop theme carries the persistent board from hero to docked workbench", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/");

  const journey = page.locator(".journey");
  const stageCanvas = page.locator(".stage-canvas");
  await expect(stageCanvas.locator("canvas")).toHaveCount(1, { timeout: 30_000 });
  await expect(stageCanvas.locator("canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".scene-loader")).toHaveCount(0, { timeout: 30_000 });
  await expect(journey).toHaveAttribute("data-fallback", "false");
  await expect(journey).toHaveAttribute("data-docked", "false");
  // The single load-in intro spin finishes upright at 360 degrees (mod 0).
  await expect(journey).toHaveAttribute("data-intro-state", "done", { timeout: 15_000 });
  await expect(journey).toHaveAttribute("data-yaw", "360.00");
  await expect(journey).toHaveAttribute("data-yaw-mod", "0.00");
  await expect(journey).toHaveAttribute("data-scroll-yaw", "0.00");

  const readJourney = () =>
    journey.evaluate((node) => Number(getComputedStyle(node).getPropertyValue("--journey")));
  expect(await readJourney()).toBeLessThan(0.05);

  const jumpTo = async (top: number) => {
    await page.evaluate((y) => {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      root.style.scrollBehavior = previous;
    }, top);
  };

  // Theme tokens, the three self-hosted type stacks and the frosted dock are live.
  const theme = await page.evaluate(async () => {
    await document.fonts.ready;
    const root = getComputedStyle(document.documentElement);
    const h1 = getComputedStyle(document.querySelector("#hero-title")!);
    const body = getComputedStyle(document.body);
    const mono = getComputedStyle(document.querySelector(".telemetry-k")!);
    const rail = getComputedStyle(document.querySelector(".chapter-rail")!);
    const loaded = new Set<string>();
    document.fonts.forEach((face) => {
      if (face.status === "loaded") loaded.add(face.family);
    });
    const anchor = document.querySelector(".hero-tease-frame")!.getBoundingClientRect();
    const canvas = document.querySelector(".stage-canvas")!.getBoundingClientRect();
    const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
    const dock = document.querySelector(".chapter-rail")!.getBoundingClientRect();
    const telemetry = document.querySelector(".telemetry-card")!.getBoundingClientRect();
    return {
      tokens: {
        ink: root.getPropertyValue("--ink").trim(),
        amber: root.getPropertyValue("--amber").trim(),
        ice: root.getPropertyValue("--ice").trim(),
        paper: root.getPropertyValue("--paper").trim(),
      },
      htmlBackground: root.backgroundColor,
      fonts: { h1: h1.fontFamily, body: body.fontFamily, mono: mono.fontFamily },
      loadedFonts: Array.from(loaded),
      rail: {
        position: rail.position,
        backdrop: rail.backdropFilter,
        background: rail.backgroundImage,
      },
      geometry: {
        anchor: { x: anchor.x, y: anchor.y, width: anchor.width, height: anchor.height },
        canvas: { x: canvas.x, y: canvas.y, width: canvas.width, height: canvas.height },
        slotTop: slot.top,
        telemetryBottom: telemetry.bottom,
        dockTop: dock.top,
        viewportHeight: window.innerHeight,
      },
    };
  });
  expect(theme.tokens).toEqual({
    ink: "#f5f0e4",
    amber: "#ffb35f",
    ice: "#8dccff",
    paper: "#050810",
  });
  expect(theme.htmlBackground).toBe("rgb(5, 8, 16)");
  expect(theme.fonts.h1).not.toBe(theme.fonts.body);
  expect(theme.fonts.mono).not.toBe(theme.fonts.body);
  expect(theme.fonts.h1).toContain("Georgia");
  expect(theme.fonts.body).toContain("system-ui");
  expect(theme.fonts.mono).toContain("monospace");
  expect(theme.loadedFonts.length).toBeGreaterThanOrEqual(3);
  expect(theme.rail.position).toBe("fixed");
  expect(theme.rail.backdrop).toContain("blur");
  expect(theme.rail.background).toContain("gradient");

  // In the hero the persistent board is centred on, and covers, the transparent anchor.
  const { anchor, canvas } = theme.geometry;
  expect(
    Math.abs(canvas.x + canvas.width / 2 - (anchor.x + anchor.width / 2)),
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(canvas.y + canvas.height / 2 - (anchor.y + anchor.height / 2)),
  ).toBeLessThanOrEqual(2);
  expect(canvas.width).toBeGreaterThanOrEqual(anchor.width);
  expect(canvas.height).toBeGreaterThanOrEqual(anchor.height);
  expect(theme.geometry.slotTop).toBeGreaterThan(theme.geometry.viewportHeight);
  await expect(stageCanvas).toHaveCSS("pointer-events", "none");

  const telemetry = page.locator(".telemetry-card");
  await expect(telemetry).toBeVisible();
  await expect(telemetry).toContainText("Ready");
  await expect(telemetry).toContainText("CPU clock");
  await expect(telemetry).toContainText("Locked");
  await expect(telemetry).toContainText("target 72 ±2");
  await expect(telemetry).toContainText("Fabric");
  await expect(telemetry).toContainText("50 MHz");
  await expect(telemetry).toContainText("Board");
  await expect(telemetry).toContainText("AC-01");
  await expect(telemetry).toContainText("Simulated");
  await expect(telemetry).toContainText("Illustrative values only");
  await expect(telemetry.locator(".telemetry-dot")).toHaveCount(1);
  await expect(telemetry.locator(".status-dot")).toHaveCount(0);
  await expect(telemetry.locator(".telemetry-meter i")).toHaveCount(8);
  expect(theme.geometry.telemetryBottom).toBeLessThanOrEqual(theme.geometry.dockTop);

  // Mid-scroll: progress is interpolating, the single canvas grows toward the slot,
  // and the stage is still not interactive.
  await jumpTo(430);
  await expect.poll(readJourney).toBeGreaterThan(0.05);
  expect(await readJourney()).toBeLessThan(0.95);
  await expect(journey).toHaveAttribute("data-docked", "false");
  const midMotion = await journey.evaluate((node) => ({
    yaw: Number(node.getAttribute("data-yaw")),
    scrollYaw: Number(node.getAttribute("data-scroll-yaw")),
  }));
  expect(midMotion.scrollYaw).toBeGreaterThan(0);
  expect(midMotion.scrollYaw).toBeLessThan(360);
  expect(Math.abs(midMotion.yaw - (360 + midMotion.scrollYaw))).toBeLessThan(0.05);
  const midBox = await stageCanvas.boundingBox();
  expect(midBox).not.toBeNull();
  expect(midBox!.width).toBeGreaterThan(canvas.width + 10);
  await expect(stageCanvas).toHaveCSS("pointer-events", "none");

  // Docked: raw progress reaches 1, the canvas matches the workbench slot exactly
  // and sits clear of the fixed dock.
  const dockScroll = await page.evaluate(() => {
    const slot = document.querySelector(".workbench-stage")!;
    return slot.getBoundingClientRect().top + window.scrollY;
  });
  await jumpTo(dockScroll - 190);
  await expect(journey).toHaveAttribute("data-docked", "true");
  await expect.poll(readJourney).toBeGreaterThan(0.99);
  await expect(journey).toHaveAttribute("data-yaw", "720.00");
  await expect(journey).toHaveAttribute("data-yaw-mod", "0.00");
  await expect(journey).toHaveAttribute("data-scroll-yaw", "360.00");
  await expect(stageCanvas).toHaveCSS("pointer-events", "auto");
  await expect(page.locator(".stage-canvas canvas")).toHaveCount(1);
  const docked = await page.evaluate(() => {
    const stage = document.querySelector(".stage-canvas")!.getBoundingClientRect();
    const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
    const dock = document.querySelector(".chapter-rail")!.getBoundingClientRect();
    return {
      stage: { x: stage.x, y: stage.y, width: stage.width, height: stage.height, bottom: stage.bottom },
      slot: { x: slot.x, y: slot.y, width: slot.width, height: slot.height },
      dockTop: dock.top,
    };
  });
  expect(Math.abs(docked.stage.x - docked.slot.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(docked.stage.y - docked.slot.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(docked.stage.width - docked.slot.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(docked.stage.height - docked.slot.height)).toBeLessThanOrEqual(2);
  expect(docked.stage.bottom).toBeLessThanOrEqual(docked.dockTop);

  // Deep links to #machine open with the board already docked.
  await page.goto("about:blank");
  await page.goto("/#machine");
  await expect(page.locator(".stage-canvas canvas")).toBeVisible({ timeout: 30_000 });
  await expect(journey).toHaveAttribute("data-docked", "true");
  await expect.poll(readJourney).toBeGreaterThan(0.99);
  await expect(journey).toHaveAttribute("data-intro-state", "skipped");
  await expect(journey).toHaveAttribute("data-yaw", "360.00");
  await expect(journey).toHaveAttribute("data-yaw-mod", "0.00");
  await expect(journey).toHaveAttribute("data-scroll-yaw", "360.00");
  const deepLink = await page.evaluate(() => {
    const stage = document.querySelector(".stage-canvas")!.getBoundingClientRect();
    const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
    return {
      dx: Math.abs(stage.x - slot.x),
      dy: Math.abs(stage.y - slot.y),
      dw: Math.abs(stage.width - slot.width),
      dh: Math.abs(stage.height - slot.height),
    };
  });
  expect(deepLink.dx).toBeLessThanOrEqual(2);
  expect(deepLink.dy).toBeLessThanOrEqual(2);
  expect(deepLink.dw).toBeLessThanOrEqual(2);
  expect(deepLink.dh).toBeLessThanOrEqual(2);

  // Scrolling back to the top returns the board to the hero anchor.
  await jumpTo(0);
  await expect(journey).toHaveAttribute("data-docked", "false");
  await expect.poll(readJourney).toBeLessThan(0.05);
  await expect(journey).toHaveAttribute("data-yaw", "0.00");
  await expect(journey).toHaveAttribute("data-yaw-mod", "0.00");
  await expect(journey).toHaveAttribute("data-scroll-yaw", "0.00");
  await expect(stageCanvas).toHaveCSS("pointer-events", "none");

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("the board plays one intro spin and a continuous clockwise scroll turn that docks upright", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.addInitScript(() => {
    const host = window as unknown as {
      __motionLog?: { states: string[]; yaws: number[] };
      __glCounts?: { draws: number; clears: number };
    };
    const log = { states: [] as string[], yaws: [] as number[] };
    host.__motionLog = log;
    const counts = { draws: 0, clears: 0 };
    host.__glCounts = counts;
    const wrap = (proto: unknown, name: string, key: "draws" | "clears") => {
      if (!proto || typeof proto !== "object") return;
      const record = proto as Record<string, unknown>;
      const original = record[name];
      if (typeof original !== "function") return;
      record[name] = function (this: unknown, ...args: unknown[]) {
        counts[key] += 1;
        return (original as (...input: unknown[]) => unknown).apply(this, args);
      };
    };
    for (const proto of [
      window.WebGLRenderingContext?.prototype,
      window.WebGL2RenderingContext?.prototype,
    ]) {
      for (const name of [
        "drawElements",
        "drawArrays",
        "drawElementsInstanced",
        "drawArraysInstanced",
      ]) {
        wrap(proto, name, "draws");
      }
      wrap(proto, "clear", "clears");
    }
    const attach = () => {
      const journey = document.querySelector<HTMLElement>(".journey");
      if (!journey) {
        window.setTimeout(attach, 10);
        return;
      }
      const read = () => {
        const state = journey.getAttribute("data-intro-state") ?? "";
        if (log.states[log.states.length - 1] !== state) log.states.push(state);
        const yaw = Number(journey.getAttribute("data-yaw"));
        if (!Number.isFinite(yaw)) return;
        if (log.yaws.length === 0 || Math.abs(log.yaws[log.yaws.length - 1] - yaw) > 0.001) {
          log.yaws.push(yaw);
        }
      };
      read();
      new MutationObserver(read).observe(journey, { attributes: true });
    };
    attach();
  });

  await page.goto("/");
  const journey = page.locator(".journey");
  await expect(page.locator(".stage-canvas canvas")).toBeVisible({ timeout: 30_000 });
  await expect(journey).toHaveAttribute("data-intro-state", "done", { timeout: 15_000 });

  const introLog = await page.evaluate(
    () =>
      (window as unknown as { __motionLog?: { states: string[]; yaws: number[] } }).__motionLog ?? {
        states: [],
        yaws: [],
      },
  );
  expect(introLog.states).toContain("running");
  expect(introLog.states[introLog.states.length - 1]).toBe("done");
  expect(introLog.states).not.toContain("skipped");
  expect(introLog.yaws.length).toBeGreaterThan(2);
  expect(Math.min(...introLog.yaws)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...introLog.yaws)).toBeLessThanOrEqual(360.01);
  for (let index = 1; index < introLog.yaws.length; index += 1) {
    expect(introLog.yaws[index]).toBeGreaterThanOrEqual(introLog.yaws[index - 1] - 0.01);
  }
  expect(introLog.yaws[introLog.yaws.length - 1]).toBeGreaterThanOrEqual(359.99);

  const readMotion = () =>
    journey.evaluate((node) => ({
      yaw: Number(node.getAttribute("data-yaw")),
      mod: Number(node.getAttribute("data-yaw-mod")),
      scrollYaw: Number(node.getAttribute("data-scroll-yaw")),
      docked: node.getAttribute("data-docked") === "true",
      intro: node.getAttribute("data-intro-state") ?? "",
    }));
  const setCounts = async (draws: number, clears: number) => {
    await page.evaluate(
      ([nextDraws, nextClears]) => {
        const counts = (window as unknown as { __glCounts?: { draws: number; clears: number } })
          .__glCounts;
        if (!counts) return;
        counts.draws = nextDraws;
        counts.clears = nextClears;
      },
      [draws, clears],
    );
  };
  const getCounts = () =>
    page.evaluate(
      () =>
        (window as unknown as { __glCounts?: { draws: number; clears: number } }).__glCounts ?? {
          draws: -1,
          clears: -1,
        },
    );

  // After the intro and its easing settle, an idle page renders no WebGL frames:
  // no continuous idle spin and no perpetual animation loop.
  await expect
    .poll(
      async () => {
        await setCounts(0, 0);
        await page.waitForTimeout(350);
        return getCounts();
      },
      { timeout: 20_000 },
    )
    .toEqual({ draws: 0, clears: 0 });
  await setCounts(0, 0);
  await page.waitForTimeout(600);
  expect(await getCounts()).toEqual({ draws: 0, clears: 0 });
  const rest = await readMotion();
  expect(rest.intro).toBe("done");
  expect(Math.abs(rest.yaw - 360)).toBeLessThan(0.01);
  expect(rest.mod).toBe(0);
  expect(rest.scrollYaw).toBe(0);

  const jumpTo = async (top: number) => {
    await page.evaluate((y) => {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      root.style.scrollBehavior = previous;
    }, top);
  };

  // Warm the workbench reveal first so the geometry below is fully settled.
  const warmSlotTop = await page.evaluate(() => {
    const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
    return slot.top + window.scrollY;
  });
  await jumpTo(Math.max(0, warmSlotTop - 120));
  await expect(journey).toHaveAttribute("data-docked", "true");
  await page.waitForTimeout(1200);
  await jumpTo(0);
  await expect
    .poll(async () => (await readMotion()).scrollYaw, { timeout: 6000 })
    .toBe(0);

  const geometry = await page.evaluate(() => {
    const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
    return { slotTop: slot.top + window.scrollY, vh: window.innerHeight };
  });
  const dockY = geometry.slotTop - 0.45 * geometry.vh;
  expect(dockY).toBeGreaterThan(200);

  const readCanvas = () =>
    page.evaluate(() => {
      const stage = document.querySelector(".stage-canvas")?.getBoundingClientRect();
      const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
      if (!stage) return null;
      return {
        stageCx: stage.x + stage.width / 2,
        stageCy: stage.y + stage.height / 2,
        stageW: stage.width,
        slotCx: slot.x + slot.width / 2,
        slotCy: slot.y + slot.height / 2,
        slotW: slot.width,
      };
    });

  const positions = [
    0,
    24,
    dockY * 0.25,
    dockY * 0.5,
    dockY * 0.75,
    dockY * 0.9,
    dockY - 25,
    dockY + 40,
  ];
  const turns: number[] = [];
  for (const y of positions) {
    await jumpTo(y);
    const expected = Math.max(0, Math.min(360, (y / dockY) * 360));
    await expect
      .poll(async () => Math.abs((await readMotion()).scrollYaw - expected), { timeout: 6000 })
      .toBeLessThanOrEqual(1.5);
    const motion = await readMotion();
    turns.push(motion.scrollYaw);
    expect(Math.abs(motion.yaw - (360 + motion.scrollYaw))).toBeLessThanOrEqual(0.05);
    if (y > dockY) {
      expect(motion.docked).toBe(true);
      expect(motion.scrollYaw).toBeCloseTo(360, 1);
      expect(motion.yaw).toBeCloseTo(720, 1);
      expect(motion.mod).toBe(0);
    } else {
      expect(motion.docked).toBe(false);
    }
  }
  // Strictly clockwise with scroll, with no dead zone at the start or before the dock.
  expect(turns[1]).toBeGreaterThan(turns[0]);
  for (let index = 2; index < turns.length; index += 1) {
    expect(turns[index]).toBeGreaterThan(turns[index - 1]);
  }

  // Approaching the dock moves the persistent stage continuously into the workbench slot.
  await jumpTo(dockY * 0.75);
  await expect
    .poll(async () => (await readMotion()).scrollYaw, { timeout: 6000 })
    .toBeGreaterThan(250);
  const before = await readCanvas();
  await jumpTo(dockY - 25);
  await expect
    .poll(async () => (await readMotion()).scrollYaw, { timeout: 6000 })
    .toBeGreaterThan(340);
  const near = await readCanvas();
  await jumpTo(dockY + 40);
  await expect(journey).toHaveAttribute("data-docked", "true");
  const docked = await readCanvas();
  expect(before).not.toBeNull();
  expect(near).not.toBeNull();
  expect(docked).not.toBeNull();
  expect(Math.abs(before!.stageCx - before!.slotCx)).toBeGreaterThan(
    Math.abs(near!.stageCx - near!.slotCx),
  );
  expect(Math.abs(near!.stageW - near!.slotW)).toBeGreaterThanOrEqual(
    Math.abs(docked!.stageW - docked!.slotW),
  );
  expect(Math.abs(near!.stageCx - docked!.stageCx)).toBeLessThan(80);
  expect(Math.abs(near!.stageW - docked!.stageW)).toBeLessThan(80);
  expect(Math.abs(docked!.stageW - docked!.slotW)).toBeLessThanOrEqual(2);
  expect(Math.abs(docked!.stageCx - docked!.slotCx)).toBeLessThanOrEqual(2);

  // Scrolling back reverses the same turn smoothly and leaves the board upright again.
  await jumpTo(dockY * 0.5);
  await expect
    .poll(async () => Math.abs((await readMotion()).scrollYaw - 180), { timeout: 6000 })
    .toBeLessThanOrEqual(1.5);
  const reverseMid = await readMotion();
  expect(reverseMid.docked).toBe(false);
  expect(reverseMid.mod).toBeGreaterThan(170);
  expect(reverseMid.mod).toBeLessThan(190);
  await jumpTo(0);
  await expect
    .poll(async () => (await readMotion()).scrollYaw, { timeout: 6000 })
    .toBe(0);
  const end = await readMotion();
  expect(end.docked).toBe(false);
  expect(end.mod).toBe(0);
  expect(Math.abs(end.yaw - 360)).toBeLessThan(0.01);

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("console supports new commands, rich cards, tab completion, history and the certificate summary", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/");
  await revealSection(page, "#console");

  const input = page.getByLabel("Enter a console command");
  const output = page.locator(".terminal-output");

  // Rich hardware cards with atlas deep links. The cards type on one entry at a time;
  // under software WebGL the staggered reveal can run slowly, so allow extra time.
  await input.fill("hardware.inspect");
  await input.press("Enter");
  await expect(output.locator(".console-hw-card")).toHaveCount(6, { timeout: 45_000 });
  const firstCard = output.locator(".console-hw-card").first();
  await expect(firstCard.locator(".console-hw-name")).toHaveText("Processor");
  await expect(firstCard.locator(".console-hw-line")).toContainText("CPU");
  await expect(firstCard.locator(".console-hw-line")).toContainText("instruction execution");
  await expect(firstCard.locator(".console-hw-link")).toHaveAttribute("href", "/atlas/cpu");
  await expect(firstCard.locator(".console-hw-signal")).not.toBeEmpty();
  await expect(output.locator(".console-hw-card").last().locator(".console-hw-name")).toHaveText(
    "Power delivery",
  );
  await shot(page, "obs-11-console-cards");

  await input.fill("hardware.inspect memory");
  await input.press("Enter");
  await expect(output.locator(".console-hw-card")).toHaveCount(7, { timeout: 45_000 });
  await expect(output.locator(".console-hw-card").last().locator(".console-hw-name")).toHaveText(
    "System memory",
  );

  await input.fill("hardware.inspect gpu");
  await input.press("Enter");
  await expect(output).toContainText("No such component: gpu");
  await expect(output).toContainText("Try one of: cpu, memory, storage, fabric, io, power");

  // Tab completion offers alternatives and fills single matches.
  await input.fill("hard");
  await input.press("Tab");
  await expect(input).toHaveValue("hardware.inspect");
  await input.fill("s");
  await input.press("Tab");
  await expect(input).toHaveValue("system.scan");
  await expect(page.locator(".terminal-completions")).toContainText("system.scan");
  await expect(page.locator(".terminal-completions")).toContainText("schema.status");
  await expect(page.locator(".terminal-completions")).toContainText("signal");
  await input.press("Tab");
  await expect(input).toHaveValue("schema.status");
  await input.press("Tab");
  await expect(input).toHaveValue("signal");
  await input.press("Escape");
  await expect(page.locator(".terminal-completions")).toHaveCount(0);
  await input.fill("");

  // History: Up/Down walks previous commands and restores the draft.
  await input.fill("whoami");
  await input.press("Enter");
  await expect(output).toContainText("Designation: Schema Overlord");
  await input.fill("schema.status");
  await input.press("Enter");
  await expect(output).toContainText("Integrity: intact.");
  await input.fill("");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("schema.status");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("whoami");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("schema.status");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("");

  // Incomplete calibration: points at /overlord with progress.
  await input.fill("overlord");
  await input.press("Enter");
  await expect(output).toContainText("Calibration incomplete: the certificate is still sealed.");
  await expect(output).toContainText("Aligned so far: 0 / 3.");
  const openCalibration = output.locator(".terminal-action").last();
  await expect(openCalibration).toHaveText("Open the Calibration");
  await expect(openCalibration).toHaveAttribute("href", "/overlord");

  // Calibrated progress: terminal badge + certificate summary.
  await page.evaluate(() => {
    window.localStorage.setItem(
      "alpha-centauri:v2:calibration",
      JSON.stringify({
        clock: true,
        fabric: true,
        schema: true,
        completed: true,
        completedAt: "2026-12-25T00:00:00.000Z",
        certificateId: "AC-2026-1225",
      }),
    );
  });
  await page.reload();
  await revealSection(page, "#console");
  await expect(page.locator(".terminal-badge")).toContainText(/Calibrated · AC-2026-1225/i);
  await expect(page.locator(".terminal-badge")).toHaveClass(/is-calibrated/);
  const input2 = page.getByLabel("Enter a console command");
  await input2.fill("overlord");
  await input2.press("Enter");
  await expect(output).toContainText("Calibration complete: all three instruments aligned.");
  await expect(output).toContainText("Recipient:  Jeffrey Agadia, Schema Overlord");
  await expect(output).toContainText("Serial:     AC-2026-1225");
  await expect(output.locator(".terminal-action").last()).toHaveAttribute("href", "/overlord");
  await expect(output.locator(".terminal-action").last()).toHaveText(
    "View and print your certificate",
  );

  // Commands that navigate to the new pages.
  const routes = [
    { command: "signal", url: /\/signal$/, heading: "#signal-title", text: "One thought" },
    { command: "atlas", url: /\/atlas$/, heading: "#atlas-title", text: "Central Processor" },
    { command: "logbook", url: /\/logbook$/, heading: ".logbook h1", text: "How this place" },
    { command: "proxima", url: /\/proxima$/, heading: "#proxima-title", text: "You looked up." },
  ];
  for (const route of routes) {
    await page.goto("/");
    await revealSection(page, "#console");
    const routeInput = page.getByLabel("Enter a console command");
    await routeInput.fill(route.command);
    await routeInput.press("Enter");
    await expect(page).toHaveURL(route.url);
    await expect(page.locator(route.heading)).toContainText(route.text);
  }

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("note ceremony seals again, persists the cracked seal and points to calibration", async ({
  page,
}) => {
  const { errors, externalRequests } = trackPage(page);
  await page.goto("/");
  await revealSection(page, "#note");

  const envelope = page.locator(".envelope");
  const dialog = page.getByRole("dialog", { name: "Jeffrey," });
  await expect(page.locator(".envelope-hint")).toContainText("Press the seal to open");
  await expect(envelope).not.toHaveClass(/is-cracked/);

  await envelope.click();
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Seal it again" })).toBeVisible();
  await expect(envelope).toHaveClass(/is-cracked/);
  await shot(page, "obs-12-note-dialog");

  // Seal it again: dialog closes, seal re-forms and the stored "opened" flag clears.
  await page.getByRole("button", { name: "Seal it again" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(envelope).not.toHaveClass(/is-cracked/);
  await expect(page.locator(".envelope-hint")).toContainText(
    "Sealed again. Press the seal to open.",
  );
  expect(await storageValue(page, "note")).toBeNull();

  // Reopen and close: the cracked seal persists across reloads.
  await envelope.click();
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Close note" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(envelope).toHaveClass(/is-cracked/);
  await expect(page.locator(".envelope-hint")).toContainText("Seal cracked");
  expect(await storageValue(page, "note")).toEqual({ opened: true });

  await page.reload();
  await revealSection(page, "#note");
  await expect(page.locator(".envelope")).toHaveClass(/is-cracked/);
  await expect(page.locator(".envelope-hint")).toContainText("Seal cracked");

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

// ---------------------------------------------------------------------------
// Reduced motion
// ---------------------------------------------------------------------------

test.describe("reduced motion on the new experiences", () => {
  test.use({ reducedMotion: "reduce" });

  test("signal steps by chapter, wax seals instantly, and decorative motion stops", async ({
    page,
  }) => {
    await page.goto("/signal");
    await expect(page.locator("#signal-title")).toContainText("One thought");
    const play = page.locator(".signal-play");
    await expect(play).toHaveAttribute("aria-label", "Play simulated signal");
    await play.click();
    await expect(page.locator(".signal-stage-topbar")).toContainText("Chapter 02 / 05");
    await expect(page.locator(".signal-time")).toContainText("00:04");
    await expect(play).toHaveAttribute("aria-label", "Play simulated signal");
    await page.waitForTimeout(350);
    await expect(page.locator(".signal-time")).toContainText("00:04");
    await play.click();
    await expect(page.locator(".signal-stage-topbar")).toContainText("Chapter 03 / 05");
    await expect(page.locator(".signal-caption")).toContainText("Memory answers with the working set");

    await page.goto("/overlord");
    await setRange(page.getByLabel("Processor clock frequency"), 72);
    await setRange(page.getByLabel("Chipset fabric balance"), 50);
    await expect(page.locator(".cal-seal-btn")).toBeEnabled();
    await page.locator(".cal-seal-btn").click();
    await expect(page.locator(".certificate")).toBeVisible();
    await expect(page.locator(".certificate")).toHaveCSS("animation-name", "none");
    await expect(page.locator(".cal-progress strong")).toHaveText("3 / 3");

    await page.goto("/");
    await page.getByRole("button", { name: /Read your note/i }).click();
    const dialog = page.getByRole("dialog", { name: "Jeffrey," });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("animation-name", "none");
    await page.getByRole("button", { name: "Seal it again" }).click();
    await expect(dialog).toHaveCount(0);

    await page.goto("/proxima");
    await page.locator(".proxima-ping").click();
    await expect(page.locator(".proxima-ping-ring")).toHaveCSS("animation-name", "none");
  });
});

// ---------------------------------------------------------------------------
// Mobile (390px)
// ---------------------------------------------------------------------------

test.describe("mobile subpages", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("every new page fits 390px and the mobile menu reaches calibration and logbook", async ({
    page,
  }) => {
    const { errors, externalRequests } = trackPage(page);

    const routes = [
      { path: "/signal", heading: "#signal-title" },
      { path: "/atlas", heading: "#atlas-title" },
      { path: "/atlas/memory", heading: "#atlas-title" },
      { path: "/overlord", heading: "#cal-title" },
      { path: "/logbook", heading: ".logbook h1" },
      { path: "/proxima", heading: "#proxima-title" },
    ];
    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.locator(route.heading)).toBeVisible();
      expect(await horizontalOverflow(page), `${route.path} should not overflow at 390px`).toBeLessThanOrEqual(1);
    }

    // The signal stage reveals and fits once scrolled into view on mobile.
    await page.goto("/signal");
    await page.locator(".signal-stage").scrollIntoViewIfNeeded();
    await expect(page.locator(".signal-stage canvas")).toBeVisible({ timeout: 30_000 });
    await expect(page.locator(".signal-stage-shell")).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await shot(page, "obs-13-mobile-signal-stage");

    // Issued certificate fits the narrow viewport too.
    await page.goto("/");
    await page.evaluate(() => {
      window.localStorage.setItem(
        "alpha-centauri:v2:calibration",
        JSON.stringify({
          clock: true,
          fabric: true,
          schema: true,
          completed: true,
          completedAt: "2026-12-25T00:00:00.000Z",
          certificateId: "AC-2026-1225",
        }),
      );
    });
    await page.goto("/overlord");
    await expect(page.locator(".certificate")).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    const certBox = await page.locator(".certificate").boundingBox();
    expect(certBox).not.toBeNull();
    expect(certBox!.x).toBeGreaterThanOrEqual(0);
    expect(certBox!.x + certBox!.width).toBeLessThanOrEqual(391);
    await page.locator(".certificate").scrollIntoViewIfNeeded();
    await shot(page, "obs-14-mobile-certificate");

    // Mobile menu: opens, closes with Escape and navigates to the logbook.
    await page.goto("/");
    await expect(page.locator("#hero-title")).toContainText("For the mind");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await page.getByRole("button", { name: "Open menu" }).click();
    const mobileNav = page.locator(".mobile-nav");
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "The Calibration" })).toHaveAttribute(
      "href",
      "/overlord",
    );
    await expect(mobileNav.getByRole("link", { name: "The Logbook" })).toHaveAttribute(
      "href",
      "/logbook",
    );
    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator(".mobile-nav").getByRole("link", { name: "The Logbook" }).click();
    await expect(page).toHaveURL(/\/logbook$/);
    await expect(page.locator(".logbook h1")).toBeVisible();
    await expect(page.locator(".mobile-nav")).toHaveCount(0);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);

    expect(errors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });
});
