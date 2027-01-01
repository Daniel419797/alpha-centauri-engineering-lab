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

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** Scrolls a section into view and waits until its scroll-reveal wrapper is active. */
async function revealSection(page: Page, rootSelector: string) {
  const target = page.locator(rootSelector).first();
  await target.scrollIntoViewIfNeeded();
  const reveals = page.locator(`${rootSelector} .reveal`);
  const count = await reveals.count();
  for (let index = 0; index < count; index += 1) {
    await expect(reveals.nth(index)).toHaveClass(/is-visible/);
  }
  await page.waitForTimeout(300);
}

/**
 * Holds the workload's auto-reset timer (2-4s range) so a visual review capture of the
 * running state cannot race the 2.8s reset on a slow software-GL machine. Calling
 * `window.__releaseWorkload()` restores timers and fires the held reset callback.
 */
async function holdWorkloadReset(page: Page) {
  await page.evaluate(() => {
    const original = window.setTimeout.bind(window);
    const held: Array<() => void> = [];
    const host = window as unknown as { __releaseWorkload?: () => void };
    host.__releaseWorkload = () => {
      window.setTimeout = original;
      delete host.__releaseWorkload;
      held.splice(0).forEach((fn) => fn());
    };
    window.setTimeout = ((
      handler: TimerHandler,
      timeout?: number,
      ...args: unknown[]
    ) => {
      if (typeof timeout === "number" && timeout >= 2000 && timeout <= 4000) {
        held.push(
          typeof handler === "function"
            ? () => handler(...args)
            : () => new Function(handler)(),
        );
        return 0;
      }
      return original(handler, timeout, ...args);
    }) as typeof window.setTimeout;
  });
}

async function releaseWorkloadReset(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { __releaseWorkload?: () => void }).__releaseWorkload?.();
  });
}

async function expectSceneReady(page: Page) {
  const canvas = page.locator(".stage-canvas canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".scene-loader")).toHaveCount(0, { timeout: 30_000 });
  const box = await canvas.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(240);
  expect(box?.height ?? 0).toBeGreaterThan(240);
  // Let the intro camera flight and environment lighting settle.
  await page.waitForTimeout(1400);
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

test("hero, observatory sections and the real-time 3D workbench load cleanly", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto("/");

  // Skip link is the first stop for keyboard users and jumps to the machine.
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#machine$/);
  // Release focus from the fixed skip link before capturing review screenshots.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("#hero-title")).toContainText("For the mind that takes");
  await expect(page.locator("#hero-title")).toContainText("things apart.");
  await expect(page.locator(".hero .eyebrow")).toContainText("From Daniel");
  await expect(page.locator(".hero .eyebrow")).toContainText("Christmas 2026");
  await expect(page.getByRole("link", { name: /Open the workbench/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Read your note/i })).toBeVisible();
  await expect(page.locator(".hero-meta")).toContainText("Schema Overlord");
  await expect(page.locator(".hero-meta")).toContainText("Alpha Centauri · Engineering Division");
  await page.waitForTimeout(1800);
  await shot(page, "desktop-01-hero");

  // The 3D stage mounts a real WebGL canvas with a healthy size.
  await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
  await expectSceneReady(page);
  await expect(page.locator("[data-testid='machine-fallback']")).toHaveCount(0);
  await expect(page.locator(".stage-status")).toContainText("Ready");
  await shot(page, "desktop-02-machine-overview", page.locator(".workbench-stage"));

  // Console section lives on paper with a real prompt.
  await revealSection(page, "#console");
  await expect(page.locator("#console-title")).toContainText("A terminal for");
  await expect(page.locator(".console-window")).toBeVisible();
  await shot(page, "desktop-03-console", page.locator("#console"));

  // Note section shows the sealed envelope.
  await revealSection(page, "#note");
  await expect(page.locator("#note-section-title")).toContainText("better on paper.");
  await expect(page.locator(".envelope")).toBeVisible();
  await shot(page, "desktop-04-note", page.locator("#note"));

  await expect(page.locator(".site-footer")).toContainText("Made by Daniel");
  await expect(page.locator(".site-footer")).toContainText("no hardware is measured or monitored");

  expect(errors).toEqual([]);
});

test("component chips drive the inspector and the 3D view controls", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
  await expectSceneReady(page);

  const chips = page.locator(".part-chip");
  await expect(chips).toHaveCount(6);
  await expect(page.locator("#inspector-name")).toHaveText("Processor");
  await expect(chips.nth(0)).toHaveAttribute("aria-pressed", "true");

  // Select RAM: inspector content, pressed state and camera focus all update.
  const memoryChip = page.getByRole("button", { name: /System memory/i });
  await memoryChip.click();
  await expect(page.locator("#inspector-name")).toHaveText("System memory");
  await expect(page.locator(".inspector-role")).toHaveText("Active working state");
  await expect(page.locator(".inspector-specs")).toContainText("Two populated DIMMs");
  await expect(page.locator(".inspector-model")).toContainText("AC-DDR5");
  await expect(page.locator(".inspector-signal")).toContainText("Close to the core");
  await expect(memoryChip).toHaveAttribute("aria-pressed", "true");
  await expect(chips.nth(0)).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(1400);
  await shot(page, "desktop-05-memory-focus", page.locator(".workbench-stage"));

  // Keyboard selection works on the next chip.
  const fabricChip = chips.nth(3);
  await fabricChip.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#inspector-name")).toHaveText("System interconnect");
  await expect(fabricChip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".inspector-summary")).toContainText("fans out PCIe lanes");

  // Exploded view lifts sub-assemblies and announces its pressed state.
  const exploded = page.getByRole("button", { name: "Exploded" });
  const assembled = page.getByRole("button", { name: "Assembled" });
  await exploded.click();
  await expect(exploded).toHaveAttribute("aria-pressed", "true");
  await expect(assembled).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(1400);
  await shot(page, "desktop-06-exploded", page.locator(".workbench-stage"));

  // Reset view returns to the overview while staying in exploded mode.
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.waitForTimeout(1400);
  await expect(exploded).toHaveAttribute("aria-pressed", "true");
  await shot(page, "desktop-07-exploded-reset", page.locator(".workbench-stage"));

  await assembled.click();
  await expect(assembled).toHaveAttribute("aria-pressed", "true");

  // Every remaining specimen reports its own data.
  const expectations = [
    { chip: /Processor/i, name: "Processor", role: "Instruction execution" },
    { chip: /NVMe storage/i, name: "NVMe storage", role: "Persistent data" },
    { chip: /Rear I\/O/i, name: "Rear I/O", role: "External communication" },
    { chip: /Power delivery/i, name: "Power delivery", role: "Regulated energy" },
  ];
  for (const item of expectations) {
    await page.locator(".part-chip").filter({ hasText: item.name }).click();
    await expect(page.locator("#inspector-name")).toHaveText(item.name);
    await expect(page.locator(".inspector-role")).toHaveText(item.role);
  }

  expect(errors).toEqual([]);
});

test("Full build mounts the board in the showcase tower, focuses parts and resets the view", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
  await expectSceneReady(page);

  const assembled = page.getByRole("button", { name: "Assembled" });
  const exploded = page.getByRole("button", { name: "Exploded" });
  const fullBuild = page.getByRole("button", { name: "Full build" });
  await expect(page.getByRole("group", { name: "Machine view" })).toBeVisible();
  await expect(assembled).toHaveAttribute("aria-pressed", "true");
  await expect(fullBuild).toHaveAttribute("aria-pressed", "false");

  // Start from a focused part so switching views also proves the focus reset.
  await page.getByRole("button", { name: /System memory/i }).click();
  await expect(page.locator("#inspector-name")).toHaveText("System memory");
  await fullBuild.click();
  await expect(fullBuild).toHaveAttribute("aria-pressed", "true");
  await expect(assembled).toHaveAttribute("aria-pressed", "false");
  await expect(exploded).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".plate-caption")).toContainText("AC-01 showcase build");
  await expect(page.locator(".plate-caption")).toContainText("Full build");
  await expect(page.locator(".plate-caption")).toContainText("Illustrative simulation");
  await expect(page.locator(".stage-status")).toContainText("Ready");
  await page.waitForTimeout(1800);
  await shot(page, "desktop-13-full-build", page.locator(".workbench-stage"));

  // Selecting a component while the tower is shown moves the inspector and camera.
  await page.getByRole("button", { name: /NVMe storage/i }).click();
  await expect(page.locator("#inspector-name")).toHaveText("NVMe storage");
  await expect(page.getByRole("button", { name: /NVMe storage/i })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.waitForTimeout(1400);
  await shot(page, "desktop-14-full-build-storage-focus", page.locator(".workbench-stage"));

  // Reset view returns to the tower overview and stays in Full build.
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.waitForTimeout(2000);
  await expect(fullBuild).toHaveAttribute("aria-pressed", "true");
  await shot(page, "desktop-15-full-build-reset", page.locator(".workbench-stage"));

  // The PSU shroud is a live 3D target inside the tower: clicking it selects power delivery.
  const canvasBox = await page.locator(".stage-canvas canvas").boundingBox();
  expect(canvasBox).not.toBeNull();
  await page.mouse.click(
    canvasBox!.x + canvasBox!.width * 0.38,
    canvasBox!.y + canvasBox!.height * 0.875,
  );
  await expect(page.locator("#inspector-name")).toHaveText("Power delivery");
  await expect(page.getByRole("button", { name: /Power delivery/i })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.waitForTimeout(1500);
  await shot(page, "desktop-16-full-build-power-focus", page.locator(".workbench-stage"));
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.waitForTimeout(1600);

  // The simulated workload drives the tower fans and lights without errors.
  await page.getByRole("button", { name: /Run workload/i }).click();
  await expect(page.locator(".stage-status")).toContainText("Simulated workload");
  await expect(page.getByRole("button", { name: "Running…" })).toBeDisabled();
  await page.waitForTimeout(900);
  // Keep the sticky header clear of the stage when capturing the running tower.
  await page.locator("#machine .workbench-stage").evaluate((node) => {
    node.scrollIntoView({ block: "start" });
    window.scrollBy(0, -96);
  });
  await page.waitForTimeout(250);
  await shot(page, "desktop-17-full-build-workload", page.locator(".workbench-stage"));
  await expect(page.getByRole("button", { name: /Run workload/i })).toBeEnabled({ timeout: 7000 });
  await expect(page.locator(".stage-status")).toContainText("Ready");

  // Returning to Assembled restores the concept-board caption and still renders.
  await assembled.click();
  await expect(assembled).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".plate-caption")).toContainText("AC-01 concept board");
  await page.waitForTimeout(1500);
  await expect(page.locator("#inspector-name")).toHaveText("Power delivery");
  await shot(page, "desktop-18-assembled-after-full-build", page.locator(".workbench-stage"));

  expect(errors).toEqual([]);
});

test("the simulated workload runs, announces status and resets to idle", async ({ page }) => {
  await page.goto("/");
  await page.locator("#machine .workbench-lower").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);

  const runButton = page.getByRole("button", { name: /Run workload/i });
  const loadMeter = page.getByRole("meter", { name: /Illustrative processing load/i });
  const memoryMeter = page.getByRole("meter", { name: /Illustrative memory in use/i });
  const state = page.locator(".workload-state");

  await expect(runButton).toBeEnabled();
  await expect(loadMeter).toHaveAttribute("aria-valuenow", "24");
  await expect(memoryMeter).toHaveAttribute("aria-valuenow", "48");
  await expect(state).toContainText("Nothing running.");
  await expect(page.locator(".fineprint")).toHaveText(
    "Simulated values only. An illustration, not hardware telemetry.",
  );

  await holdWorkloadReset(page);
  await runButton.click();
  const runningButton = page.getByRole("button", { name: "Running…" });
  await expect(runningButton).toBeDisabled();
  await expect(loadMeter).toHaveAttribute("aria-valuenow", "92");
  await expect(loadMeter).toHaveAttribute("aria-valuetext", "92 percent, simulated");
  await expect(memoryMeter).toHaveAttribute("aria-valuenow", "84");
  await expect(state).toContainText("Demo running. The lines on the board are lighting up.");
  await expect(page.locator(".stage-status")).toContainText("Simulated workload");
  await expect(page.locator(".status-dot")).toHaveClass(/is-running/);
  await page.waitForTimeout(600);
  await shot(page, "desktop-08-workload-running", page.locator(".workbench-lower"));
  await expect(state).toContainText("Demo running.");

  // Simulated run ends on its own and returns focus to the run button.
  await releaseWorkloadReset(page);
  await expect(page.getByRole("button", { name: /Run workload/i })).toBeEnabled({
    timeout: 6000,
  });
  await expect(loadMeter).toHaveAttribute("aria-valuenow", "24");
  await expect(memoryMeter).toHaveAttribute("aria-valuenow", "48");
  await expect(state).toContainText("Nothing running.");
  await expect(page.locator(".stage-status")).toContainText("Ready");
  await expect(runButton).toBeFocused();
});

test("console answers typed commands, chips and unknown input, and clears", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await revealSection(page, "#console");

  const input = page.getByLabel("Enter a console command");
  const output = page.locator(".terminal-output");
  await expect(output).toContainText("Alpha Centauri operator console");
  await expect(output).toContainText("Type `help` for the list of commands.");

  await input.fill("whoami");
  await input.press("Enter");
  await expect(output).toContainText("Jeffrey Agadia");
  await expect(output).toContainText("Designation: Schema Overlord");
  await expect(output).toContainText("Alias: Alpha Centauri");

  await input.fill("SCHEMA.STATUS");
  await input.press("Enter");
  await expect(output).toContainText("Constraints: enforced");
  await expect(output).toContainText("Integrity: intact.");

  await input.fill("hardware.inspect");
  await input.press("Enter");
  await expect(output.locator(".console-hw-card")).toHaveCount(6);
  const hwLines = output.locator(".console-hw-line");
  await expect(hwLines.first()).toContainText("CPU");
  await expect(hwLines.first()).toContainText("instruction execution");
  await expect(hwLines.last()).toContainText("VRM");
  await expect(hwLines.last()).toContainText("regulated energy");

  // Suggestion chip runs its command like typing it.
  await page.getByRole("button", { name: "system.scan", exact: true }).click();
  await expect(output).toContainText("Six parts online.");
  await expect(input).toBeFocused();

  await input.fill("make me coffee");
  await input.press("Enter");
  await expect(output).toContainText("Command not found: make me coffee");
  await expect(output).toContainText("Type `help` to see what this console knows.");

  await input.fill("sudo rm -rf /");
  await input.press("Enter");
  await expect(output).toContainText("Nice try, Schema Overlord.");

  await input.fill("christmas.message");
  await input.press("Enter");
  await expect(output).toContainText("Merry Christmas, Jeffrey.");
  await expect(output).toContainText("Keep building things worth understanding.");
  await expect(output).toContainText("- Daniel");

  // `note` breaks the seal from inside the terminal.
  await input.fill("note");
  await input.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Jeffrey," });
  await expect(dialog).toBeVisible();
  await expect(output).toContainText("Opening the envelope…");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await input.fill("ls");
  await input.press("Enter");
  await expect(output).toContainText("machine/   console/   note.txt   README.md");

  await input.fill("clear");
  await input.press("Enter");
  await expect(page.locator(".terminal-empty")).toHaveText(
    "Console cleared. Type a command below.",
  );

  await input.fill("help");
  await input.press("Enter");
  await expect(output).toContainText("Available commands:");
  await expect(output).toContainText("check on the Schema Overlord's domain");

  expect(errors).toEqual([]);
});

test("Daniel's note opens from the hero and the envelope, traps focus and closes", async ({
  page,
}) => {
  await page.goto("/");

  const heroTrigger = page.getByRole("button", { name: /Read your note/i });
  const dialog = page.getByRole("dialog", { name: "Jeffrey," });
  await heroTrigger.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("FROM DANIEL · TO JEFFREY");
  await expect(dialog).toContainText("CHRISTMAS · 25 DECEMBER 2026");
  await expect(dialog).toContainText("Merry Christmas, bro.");
  await expect(dialog).toContainText(
    "I wanted to make you something you could actually get lost in, not a card you read once, but a little workshop full of the things you love: a machine to take apart, a console to poke at, some pages to wander through, and a certificate with your name on it.",
  );
  await expect(dialog).toContainText(
    "You have this way of looking at things. You notice how they fit together, you ask the question after the obvious one, and you care enough to see what's really going on underneath.",
  );
  await expect(dialog).toContainText("So I built Alpha Centauri for you.");
  await expect(dialog).toContainText("Thank you for being such a good friend.");
  await expect(dialog).toContainText("Merry Christmas, Jeffrey. I hope you have the best day.");
  await expect(dialog.locator(".letter-signature")).toHaveText("Daniel");
  await expect(page.locator(".letter-close")).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  // Focus stays inside the dialog: Shift+Tab from the first control wraps to the last.
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Close note" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".letter-close")).toBeFocused();
  await page.waitForTimeout(650);
  await shot(page, "desktop-09-note-dialog");

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(heroTrigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

  // Open from the wax-sealed envelope in the note gallery.
  await revealSection(page, "#note");
  await page.waitForTimeout(950);
  await shot(page, "desktop-10-note-envelope", page.locator("#note"));
  const envelope = page.locator(".envelope");
  await envelope.click();
  await expect(dialog).toBeVisible();
  await expect(page.locator(".letter-close")).toBeFocused();

  // Backdrop mousedown closes and restores focus to the envelope.
  await page.mouse.click(12, 12);
  await expect(dialog).toHaveCount(0);
  await expect(envelope).toBeFocused();

  // Dismiss button closes too.
  await envelope.click();
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Close note" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(envelope).toBeFocused();
});

test("mouse wheel over the 3D stage scrolls the page; Ctrl+wheel is captured for zooming", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
  await expectSceneReady(page);

  const box = await page.locator(".stage-canvas canvas").boundingBox();
  expect(box).not.toBeNull();
  const cx = box!.x + box!.width / 2;
  const cy = box!.y + box!.height / 2;
  await page.mouse.move(cx, cy);

  // Ctrl+wheel is left to the orbit controls: the page itself must not move.
  const beforeZoom = await page.evaluate(() => window.scrollY);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -120);
  await page.keyboard.up("Control");
  await page.waitForTimeout(450);
  const afterZoom = await page.evaluate(() => window.scrollY);
  expect(Math.abs(afterZoom - beforeZoom)).toBeLessThan(10);

  // A plain wheel keeps scrolling the page so the stage never traps the reader.
  await page.mouse.move(cx, Math.min(cy, 700));
  await page.mouse.wheel(0, 420);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(beforeZoom + 150);
});

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("390px viewport has no horizontal overflow and every section stays usable", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await expect(page.locator("#hero-title")).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await page.waitForTimeout(1500);
    // On a 390px screen the board finishes its one intro spin upright and the
    // compact telemetry card stays above the fixed dock.
    await expect(page.locator(".journey")).toHaveAttribute("data-intro-state", "done", {
      timeout: 15_000,
    });
    await expect(page.locator(".journey")).toHaveAttribute("data-yaw-mod", "0.00");
    // On a 390px screen the compact telemetry card stays above the fixed dock.
    const heroDock = await page.evaluate(() => {
      const telemetry = document.querySelector(".telemetry-card")!.getBoundingClientRect();
      const dock = document.querySelector(".chapter-rail")!.getBoundingClientRect();
      return {
        telemetryBottom: telemetry.bottom,
        dockTop: dock.top,
        dockLeft: dock.left,
        dockRight: dock.right,
        viewportWidth: window.innerWidth,
      };
    });
    expect(heroDock.telemetryBottom).toBeLessThanOrEqual(heroDock.dockTop);
    expect(heroDock.dockLeft).toBeGreaterThanOrEqual(0);
    expect(heroDock.dockRight).toBeLessThanOrEqual(heroDock.viewportWidth + 1);
    await shot(page, "mobile-01-hero");

    // 3D workbench
    await page.locator("#machine .workbench").scrollIntoViewIfNeeded();
    await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);
    await expectSceneReady(page);
    await expect(page.locator(".part-chip")).toHaveCount(6);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await shot(page, "mobile-02-machine", page.locator(".workbench-stage"));

    // Full build fits the 390px stage and can return to the board.
    const mobileFullBuild = page.getByRole("button", { name: "Full build" });
    const mobileAssembled = page.getByRole("button", { name: "Assembled" });
    await mobileFullBuild.scrollIntoViewIfNeeded();
    await mobileFullBuild.click();
    await expect(mobileFullBuild).toHaveAttribute("aria-pressed", "true");
    await expect(mobileAssembled).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".plate-caption")).toContainText("Full build");
    await page.waitForTimeout(1600);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    // Dock the mobile stage explicitly; the board must finish its turn upright.
    await page.locator(".workbench-stage").evaluate((node) => {
      const top = node.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, Math.max(0, top - 180));
    });
    await expect(page.locator(".journey")).toHaveAttribute("data-docked", "true");
    await expect(page.locator(".journey")).toHaveAttribute("data-yaw-mod", "0.00", {
      timeout: 15_000,
    });
    const mobileStage = await page.locator(".workbench-stage").boundingBox();
    expect(mobileStage).not.toBeNull();
    expect(mobileStage!.x).toBeGreaterThanOrEqual(0);
    expect(mobileStage!.x + mobileStage!.width).toBeLessThanOrEqual(390.5);
    await shot(page, "mobile-08-full-build", page.locator(".workbench-stage"));
    await mobileAssembled.click();
    await expect(mobileAssembled).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(800);

    // Workload panel
    const runButton = page.getByRole("button", { name: /Run workload/i });
    await runButton.scrollIntoViewIfNeeded();
    await runButton.click();
    await expect(page.getByRole("button", { name: "Running…" })).toBeDisabled();
    await page.waitForTimeout(450);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await shot(page, "mobile-03-workload");
    await expect(page.getByRole("button", { name: /Run workload/i })).toBeEnabled({
      timeout: 6000,
    });

    // Console
    await revealSection(page, "#console");
    await expect(page.locator(".terminal-prompt-short")).toBeVisible();
    await expect(page.locator(".terminal-prompt-full")).toBeHidden();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    // The terminal window itself must fit inside the 390px viewport, not just be clipped.
    const consoleBox = await page.locator(".console-window").boundingBox();
    expect(consoleBox).not.toBeNull();
    expect(consoleBox!.x).toBeGreaterThanOrEqual(0);
    expect(consoleBox!.x + consoleBox!.width).toBeLessThanOrEqual(390.5);
    await shot(page, "mobile-04-console", page.locator(".console-window"));
    const input = page.getByLabel("Enter a console command");
    await input.fill("help");
    await input.press("Enter");
    await expect(page.locator(".terminal-output")).toContainText("Available commands:");

    // Note gallery + dialog
    await revealSection(page, "#note");
    await page.waitForTimeout(700);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await shot(page, "mobile-05-note", page.locator("#note .note-inner"));
    await page.locator(".envelope").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const dialogBox = await page.locator(".letter").boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(dialogBox!.x).toBeGreaterThanOrEqual(0);
    expect(dialogBox!.width).toBeLessThanOrEqual(390);
    await page.waitForTimeout(650);
    await shot(page, "mobile-06-note-dialog");
    // The whole letter is reachable inside the dialog's own scroll area.
    await page.locator(".letter").evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    await expect(page.locator(".letter-signature")).toContainText("Daniel");
    await shot(page, "mobile-07-note-dialog-end");
    await page.getByRole("button", { name: "Close note" }).click();
    await expect(dialog).toHaveCount(0);

    // Footer
    await page.locator(".site-footer").scrollIntoViewIfNeeded();
    await expect(page.locator(".footer-fine")).toContainText("illustrative simulation");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);

    expect(errors).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("content is immediately visible, animations stop and interactions still work", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    await page.goto("/");

    await expect(page.locator("#hero-title")).toBeVisible();
    await expect(page.locator(".hero-copy .eyebrow")).toHaveCSS("opacity", "1");
    await expect(page.locator("#hero-title")).toHaveCSS("opacity", "1");
    const heroAnimation = await page
      .locator(".hero-copy .eyebrow")
      .evaluate((node) => getComputedStyle(node).animationName);
    expect(heroAnimation).toBe("none");

    // The scroll journey snaps instead of morphing: still in the hero, then docked.
    const reducedJourney = page.locator(".journey");
    await expect(reducedJourney).toHaveAttribute("data-docked", "false");
    // Reduced motion disables the intro spin and any animated scroll turn.
    await expect(reducedJourney).toHaveAttribute("data-intro-state", "skipped");
    await expect(reducedJourney).toHaveAttribute("data-yaw", "0.00");
    await expect(reducedJourney).toHaveAttribute("data-yaw-mod", "0.00");
    await expect(reducedJourney).toHaveAttribute("data-scroll-yaw", "0.00");
    await page.evaluate(() => {
      const root = document.documentElement;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, 320);
    });
    await page.waitForTimeout(200);
    expect(
      await page
        .locator(".journey")
        .evaluate((node) => Number(getComputedStyle(node).getPropertyValue("--journey"))),
    ).toBe(0);
    await expect(reducedJourney).toHaveAttribute("data-docked", "false");
    await expect(reducedJourney).toHaveAttribute("data-yaw", "0.00");
    await expect(reducedJourney).toHaveAttribute("data-scroll-yaw", "0.00");

    // Scroll reveals are already visible without waiting for the transition.
    const consoleReveal = page.locator("#console .reveal").first();
    await expect(consoleReveal).toHaveCSS("opacity", "1");
    await expect(consoleReveal).toHaveCSS("transform", "none");

    await page.getByRole("button", { name: /Read your note/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
    await expect(reducedJourney).toHaveAttribute("data-docked", "true");
    expect(
      await page
        .locator(".journey")
        .evaluate((node) => Number(getComputedStyle(node).getPropertyValue("--journey"))),
    ).toBe(1);
    await expect(reducedJourney).toHaveAttribute("data-yaw", "360.00");
    await expect(reducedJourney).toHaveAttribute("data-yaw-mod", "0.00");
    await expect(reducedJourney).toHaveAttribute("data-scroll-yaw", "360.00");
    const reducedFit = await page.evaluate(() => {
      const stage = document.querySelector(".stage-canvas")!.getBoundingClientRect();
      const slot = document.querySelector(".workbench-stage")!.getBoundingClientRect();
      return {
        dx: Math.abs(stage.x - slot.x),
        dy: Math.abs(stage.y - slot.y),
        dw: Math.abs(stage.width - slot.width),
        dh: Math.abs(stage.height - slot.height),
      };
    });
    expect(reducedFit.dx).toBeLessThanOrEqual(2);
    expect(reducedFit.dy).toBeLessThanOrEqual(2);
    expect(reducedFit.dw).toBeLessThanOrEqual(2);
    expect(reducedFit.dh).toBeLessThanOrEqual(2);
    await expect(page.locator(".part-chip").first()).toBeVisible();
    const reducedFullBuild = page.getByRole("button", { name: "Full build" });
    await reducedFullBuild.click();
    await expect(reducedFullBuild).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".plate-caption")).toContainText("Full build");
    await expect(page.locator(".stage-canvas canvas")).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Assembled" }).click();
    await expect(page.getByRole("button", { name: "Assembled" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: /System memory/i }).click();
    await expect(page.locator("#inspector-name")).toHaveText("System memory");
    await page.getByRole("button", { name: /Run workload/i }).click();
    await expect(page.getByRole("meter", { name: /Illustrative processing load/i })).toHaveAttribute(
      "aria-valuenow",
      "92",
    );

    expect(errors).toEqual([]);
  });
});

test("WebGL failure falls back to an accessible, fully working 2D schematic", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
  });
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (typeof type === "string" && type.toLowerCase().includes("webgl")) return null;
      return (original as (...input: unknown[]) => unknown).apply(this, [type, ...args]);
    } as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });
  const page = await context.newPage();

  await page.goto("/");
  await page.locator("#machine .workbench-stage").scrollIntoViewIfNeeded();
  await expect(page.locator("#machine .reveal").last()).toHaveClass(/is-visible/);

  const fallback = page.getByTestId("machine-fallback");
  await expect(fallback).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".journey")).toHaveAttribute("data-fallback", "true");
  await expect(page.locator(".journey")).toHaveAttribute("data-intro-state", "skipped");
  await expect(page.locator(".journey")).toHaveAttribute("data-yaw-mod", "0.00");
  await expect(page.locator(".stage-canvas")).toHaveCount(0);
  await expect(page.locator(".stage-canvas canvas")).toHaveCount(0);
  await expect(page.locator(".hero-tease")).toHaveClass(/is-fallback/);
  await expect(page.locator(".hero-tease-fallback")).toBeVisible();
  await expect(page.locator(".telemetry-card")).toContainText("Schematic view");
  await expect(page.locator(".stage-status")).toContainText("Schematic view");
  await expect(page.getByRole("button", { name: "Reset view" })).toBeDisabled();
  await expect(fallback.locator(".fallback-hotspot")).toHaveCount(6);

  // The Full build toggle is harmless in the schematic fallback: no canvas, no crash.
  const fallbackFullBuild = page.getByRole("button", { name: "Full build" });
  await fallbackFullBuild.click();
  await expect(fallbackFullBuild).toHaveAttribute("aria-pressed", "true");
  await expect(fallback).toBeVisible();
  await expect(page.locator(".stage-status")).toContainText("Schematic view");
  await expect(page.locator(".stage-canvas canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Assembled" }).click();
  await expect(page.getByRole("button", { name: "Assembled" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Schematic hotspots still select components and update the inspector.
  await page.getByRole("button", { name: /02 System memory/ }).click();
  await expect(page.locator("#inspector-name")).toHaveText("System memory");
  await expect(page.getByRole("button", { name: /02 System memory/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Simulated workload still runs against the schematic.
  await page.getByRole("button", { name: /Run workload/i }).click();
  await expect(page.getByRole("button", { name: "Running…" })).toBeDisabled();
  await expect(fallback.locator(".fallback-board")).toHaveClass(/is-running/);
  await expect(page.getByRole("meter", { name: /Illustrative processing load/i })).toHaveAttribute(
    "aria-valuenow",
    "92",
  );
  await page.waitForTimeout(500);
  await shot(page, "desktop-11-fallback", page.locator(".workbench-stage"));
  await shot(page, "desktop-12-fallback-workload", page.locator(".workbench-lower"));
  await expect(page.getByRole("button", { name: /Run workload/i })).toBeEnabled({
    timeout: 6000,
  });
  await expect(fallback.locator(".fallback-board")).not.toHaveClass(/is-running/);

  await context.close();
});
