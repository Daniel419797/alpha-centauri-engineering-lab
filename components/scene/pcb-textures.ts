import * as THREE from "three";

/** Canvas-drawn textures keep the 3D scene self-contained: no external images or fonts. */

const BOARD_W = 14;
const BOARD_D = 10;
const PCB_W = 2048;
const PCB_H = 1463;

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available in this browser");
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, anisotropy = 8): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type DrawCtx = CanvasRenderingContext2D & { letterSpacing?: string };

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function setLetterSpacing(ctx: DrawCtx, value: string) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = value;
}

/**
 * Draws the full PCB artwork: solder mask, routed copper traces, vias, silkscreen
 * labels, a ghosted logo and mounting-hole rings. Mapped onto the board's top face.
 */
export function createPcbTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(PCB_W, PCB_H);
  const px = (x: number) => ((x + BOARD_W / 2) / BOARD_W) * PCB_W;
  const py = (z: number) => ((z + BOARD_D / 2) / BOARD_D) * PCB_H;

  // --- base solder mask -----------------------------------------------------
  const base = ctx.createLinearGradient(0, 0, PCB_W, PCB_H);
  base.addColorStop(0, "#0c1c15");
  base.addColorStop(0.5, "#10251b");
  base.addColorStop(1, "#0a1711");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, PCB_W, PCB_H);

  const glow = ctx.createRadialGradient(px(-1.2), py(-0.4), 40, px(-1.2), py(-0.4), 900);
  glow.addColorStop(0, "rgba(42, 82, 60, 0.35)");
  glow.addColorStop(1, "rgba(10, 23, 17, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PCB_W, PCB_H);

  const random = mulberry32(42);
  for (let i = 0; i < 2600; i += 1) {
    const x = random() * PCB_W;
    const y = random() * PCB_H;
    const size = 1 + random() * 1.8;
    ctx.fillStyle = random() > 0.5 ? "rgba(255,255,255,0.028)" : "rgba(0,0,0,0.07)";
    ctx.fillRect(x, y, size, size);
  }

  // Subtle zone tints so the board reads as functional areas.
  const zone = (x1: number, z1: number, x2: number, z2: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(px(x1), py(z1), px(x2) - px(x1), py(z2) - py(z1));
  };
  zone(-5.8, -4.85, -2.9, -3.7, "rgba(70, 48, 20, 0.16)");
  zone(-1.2, 1.7, -0.55, 2.75, "rgba(210, 160, 90, 0.05)");
  zone(4.7, 1.9, 6.5, 3.65, "rgba(0, 0, 0, 0.12)");

  // --- routing helpers ------------------------------------------------------
  type P = [number, number];
  const tracePath = (points: P[], width: number, color: string) => {
    ctx.beginPath();
    points.forEach(([x, z], index) => {
      if (index === 0) ctx.moveTo(px(x), py(z));
      else ctx.lineTo(px(x), py(z));
    });
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  const signal = "rgba(196, 170, 112, 0.34)";
  const signalBright = "rgba(214, 178, 112, 0.5)";
  const power = "rgba(226, 154, 88, 0.55)";
  const via = (x: number, z: number, radius = 4.2) => {
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius, 0, Math.PI * 2);
    ctx.fillStyle = "#c8965a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = "#08130e";
    ctx.fill();
  };

  // deferred layer: draw all traces first, then vias and silkscreen on top.
  // CPU -> RAM channel bundle.
  for (let i = 0; i < 14; i += 1) {
    const z0 = -1.25 + i * 0.13;
    tracePath(
      [
        [-1.05, z0],
        [-0.62, z0],
        [-0.42, z0 - 0.18],
        [0.8, z0 - 0.18],
      ],
      2.3,
      signal,
    );
    via(-0.42, z0 - 0.18, 3.4);
  }

  // CPU -> M.2 storage bundle.
  for (let i = 0; i < 8; i += 1) {
    const x0 = -3.2 + i * 0.26;
    tracePath(
      [
        [x0, 0.78],
        [x0, 1.18],
        [x0 + 0.28, 1.46],
        [x0 + 0.28, 1.86],
      ],
      2.3,
      signal,
    );
  }

  // CPU -> chipset / PCIe lanes.
  for (let i = 0; i < 8; i += 1) {
    const z1 = 1.38 + i * 0.055;
    tracePath(
      [
        [-1.05, 0.84],
        [-0.72, 0.84 + i * 0.03],
        [-0.3 + i * 0.02, z1],
        [4.85, z1],
      ],
      2.2,
      signal,
    );
    via(4.85, z1, 3.2);
  }

  // VRM -> CPU power rails (thicker, warmer copper).
  for (let i = 0; i < 6; i += 1) {
    const x0 = -3.1 + i * 0.3;
    tracePath(
      [
        [x0, -3.2],
        [x0, -2.55],
        [x0 + 0.2, -2.35],
        [x0 + 0.2, -1.6],
      ],
      5,
      power,
    );
  }

  // CPU -> rear I/O.
  for (let i = 0; i < 5; i += 1) {
    tracePath(
      [
        [-3.38, -1.15 + i * 0.14],
        [-4.0, -1.15 + i * 0.14],
        [-4.25, -1.4 + i * 0.14],
        [-5.1, -1.4 + i * 0.14],
        [-5.5, -1.8 + i * 0.14],
        [-6.3, -1.8 + i * 0.14],
      ],
      2.3,
      signal,
    );
  }

  // Decorative meander traces (upper right & lower centre).
  for (let i = 0; i < 6; i += 1) {
    const z0 = -4.55 + i * 0.11;
    tracePath(
      [
        [1.05, z0],
        [1.55, z0],
        [1.75, z0 + 0.2],
        [2.25, z0 + 0.2],
        [2.45, z0],
        [2.95, z0],
      ],
      2,
      signal,
    );
    via(2.95, z0, 3);
  }
  for (let i = 0; i < 5; i += 1) {
    const z0 = 4.08 + i * 0.1;
    tracePath(
      [
        [2.05, z0],
        [2.6, z0],
        [2.85, z0 + 0.2],
        [3.6, z0 + 0.2],
        [3.9, z0],
        [4.7, z0],
      ],
      2,
      signal,
    );
    via(4.7, z0, 3);
  }

  // PCIe lane hints between slots.
  for (let i = 0; i < 7; i += 1) {
    const z0 = 2.38 + i * 0.075;
    tracePath(
      [
        [0.75, z0],
        [2.4 + i * 0.2, z0],
        [2.62 + i * 0.2, z0 + 0.18],
        [4.3 + i * 0.06, z0 + 0.18],
      ],
      1.8,
      signalBright,
    );
  }

  // Scattered spare vias for texture.
  for (let i = 0; i < 85; i += 1) {
    const x = -6.6 + random() * 13.2;
    const z = -4.6 + random() * 9.2;
    via(x, z, 2.6 + random() * 1.2);
  }

  // --- mounting holes -------------------------------------------------------
  const holes: P[] = [
    [-6.6, 4.35],
    [6.6, 4.35],
    [-6.6, 0.62],
    [6.6, -4.5],
    [0.2, 4.55],
    [1.7, -4.55],
  ];
  holes.forEach(([x, z]) => {
    ctx.beginPath();
    ctx.arc(px(x), py(z), 26, 0, Math.PI * 2);
    ctx.fillStyle = "#c8965a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), 16, 0, Math.PI * 2);
    ctx.fillStyle = "#06100c";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), 9, 0, Math.PI * 2);
    ctx.fillStyle = "#1a2a22";
    ctx.fill();
  });

  // --- silkscreen -----------------------------------------------------------
  const silk = "rgba(232, 231, 219, 0.6)";
  const silkDim = "rgba(232, 231, 219, 0.38)";
  const c = ctx as DrawCtx;
  const label = (
    value: string,
    x: number,
    z: number,
    size: number,
    options: {
      color?: string;
      align?: CanvasTextAlign;
      weight?: string;
      font?: string;
      spacing?: string;
      baseline?: CanvasTextBaseline;
    } = {},
  ) => {
    ctx.save();
    ctx.translate(px(x), py(z));
    ctx.font = `${options.weight ?? "500"} ${size}px ${options.font ?? '"JetBrains Mono", Consolas, monospace'}`;
    ctx.fillStyle = options.color ?? silk;
    ctx.textAlign = options.align ?? "center";
    ctx.textBaseline = options.baseline ?? "middle";
    setLetterSpacing(c, options.spacing ?? "1.5px");
    ctx.fillText(value, 0, 0);
    ctx.restore();
  };

  // Ghosted component courtyards.
  ctx.strokeStyle = silkDim;
  ctx.lineWidth = 2;
  roundedRectPath(ctx, px(-3.5), py(-1.7), px(0.3) - px(-3.5), py(0.9) - py(-1.7), 14);
  ctx.stroke();
  roundedRectPath(ctx, px(4.75), py(1.85), px(6.55) - px(4.75), py(3.65) - py(1.85), 12);
  ctx.stroke();

  label("ALPHA CENTAURI", 4.55, -2.62, 25, {
    weight: "700",
    spacing: "4px",
    color: "rgba(232, 231, 219, 0.72)",
    font: "Manrope, Arial, sans-serif",
  });
  label("ENGINEERING DIVISION · AC-01 REV 2.6", 4.55, -2.38, 13, { spacing: "2px", color: silkDim });
  label("DESIGNED FOR SCHEMA OVERLORD · NO. 001", 4.55, -4.62, 12, { spacing: "2px", color: silkDim });

  // Silkscreen α emblem.
  ctx.save();
  ctx.translate(px(4.55), py(-3.5));
  ctx.strokeStyle = "rgba(232, 231, 219, 0.3)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(232, 231, 219, 0.42)";
  ctx.font = 'italic 122px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("α", 0, 8);
  ctx.restore();

  // Slot and header labels.
  label("CPU0", -3.62, 0.98, 15, { spacing: "2px" });
  label("VRM · 8+2 PHASE", -2.2, -4.95, 12, { spacing: "1.5px", color: silkDim });
  label("REAR_IO", -6.45, 0.42, 12, { spacing: "1.5px", color: silkDim });
  label("M2_1 · PCIE 5.0 x4", -2.0, 1.63, 13, { spacing: "1.5px", color: silkDim });
  label("M2_2", -2.0, 3.66, 13, { spacing: "1.5px", color: silkDim });
  label("FCH · FABRIC", 5.65, 3.76, 13, { spacing: "1.5px", color: silkDim });
  label("PCIE_X16", 2.5, 2.34, 12, { spacing: "1.5px", color: silkDim });
  label("PCIE_X4", 1.4, 3.26, 12, { spacing: "1.5px", color: silkDim });
  label("PCIE_X1", 1.1, 4.16, 12, { spacing: "1.5px", color: silkDim });
  label("AUDIO", -6.25, 2.55, 12, { spacing: "1.5px", color: silkDim });
  label("F_PANEL", -5.85, 3.36, 12, { spacing: "1.5px", color: silkDim });
  label("CMOS", -4.35, 4.5, 12, { spacing: "1.5px", color: silkDim });
  label("BIOS", -4.65, 2.84, 12, { spacing: "1.5px", color: silkDim });

  const dimmLabels = ["DDR5_A1", "DDR5_A2", "DDR5_B1", "DDR5_B2"];
  [0.75, 1.6, 2.45, 3.3].forEach((x, index) => {
    ctx.save();
    ctx.translate(px(x), py(1.63));
    ctx.rotate(-Math.PI / 2);
    ctx.font = '500 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = silkDim;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    setLetterSpacing(c, "1.4px");
    ctx.fillText(dimmLabels[index], 0, 0);
    ctx.restore();
  });

  // Bottom-right dedication, set in a warmer silk tone.
  ctx.save();
  ctx.translate(px(5.45), py(4.58));
  ctx.font = 'italic 34px Georgia, "Times New Roman", serif';
  ctx.fillStyle = "rgba(232, 231, 219, 0.48)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("made for Jeffrey", 0, 0);
  ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = "rgba(224, 162, 107, 0.62)";
  setLetterSpacing(c, "3px");
  ctx.fillText("CHRISTMAS 2026 · α", 0, 30);
  ctx.restore();

  // Board edge highlight.
  ctx.strokeStyle = "rgba(220, 230, 215, 0.1)";
  ctx.lineWidth = 6;
  roundedRectPath(ctx, 4, 4, PCB_W - 8, PCB_H - 8, 22);
  ctx.stroke();

  return toTexture(canvas);
}

/** Dark laser-etched markings printed on the CPU heat spreader. */
export function createIhsTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  const ink = "rgba(20, 27, 24, 0.8)";
  const soft = "rgba(20, 27, 24, 0.5)";

  ctx.strokeStyle = soft;
  ctx.lineWidth = 4;
  roundedRectPath(ctx, 30, 30, 452, 452, 34);
  ctx.stroke();

  // Pin-1 corner marker.
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(34, 34);
  ctx.lineTo(34, 102);
  ctx.lineTo(72, 34);
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = '700 40px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "5px");
  ctx.fillText("ALPHA CENTAURI", 262, 122);

  ctx.strokeStyle = soft;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, 154);
  ctx.lineTo(416, 154);
  ctx.stroke();

  ctx.font = '600 118px Georgia, "Times New Roman", serif';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("AC-01", 256, 252);

  ctx.font = '600 23px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "3px");
  ctx.fillStyle = soft;
  ctx.fillText("SCHEMA OVERLORD EDITION", 256, 336);

  ctx.font = '500 19px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "2px");
  ctx.fillStyle = soft;
  ctx.textAlign = "left";
  ctx.fillText("MADE FOR JEFFREY", 84, 412);
  ctx.textAlign = "right";
  ctx.fillText("α · 2026", 428, 412);

  return toTexture(canvas);
}

/** Brushed-copper DIMM badge. */
export function createRamBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#f0b77c");
  grad.addColorStop(0.45, "#d48f55");
  grad.addColorStop(1, "#a7612f");
  ctx.fillStyle = grad;
  roundedRectPath(ctx, 0, 0, 512, 256, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(38, 22, 10, 0.42)";
  ctx.lineWidth = 6;
  roundedRectPath(ctx, 12, 12, 488, 232, 14);
  ctx.stroke();

  // Brushed metal streaks.
  const random = mulberry32(7);
  for (let i = 0; i < 90; i += 1) {
    const y = random() * 256;
    ctx.strokeStyle = random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(60,30,10,0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (random() - 0.5) * 6);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(34, 20, 9, 0.88)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 84px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "3px");
  ctx.fillText("AC·DDR5", 256, 108);
  ctx.font = '600 25px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "5px");
  ctx.fillStyle = "rgba(34, 20, 9, 0.68)";
  ctx.fillText("ALPHA CENTAURI", 256, 182);
  return toTexture(canvas);
}

/** Label for the NVMe drive's copper heat spreader. */
export function createSsdLabelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 310);
  ctx.fillStyle = "#131918";
  roundedRectPath(ctx, 0, 0, 512, 310, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(224, 162, 107, 0.45)";
  ctx.lineWidth = 4;
  roundedRectPath(ctx, 8, 8, 496, 294, 12);
  ctx.stroke();
  ctx.fillStyle = "#d99156";
  ctx.fillRect(9, 9, 494, 7);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e0a26b";
  ctx.font = '600 22px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("ALPHA CENTAURI", 34, 62);

  ctx.fillStyle = "#f1ece1";
  ctx.font = '700 68px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "1px");
  ctx.fillText("NVMe SSD", 32, 130);

  ctx.strokeStyle = "rgba(241, 236, 225, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 172);
  ctx.lineTo(478, 172);
  ctx.stroke();

  ctx.fillStyle = "#a6a394";
  ctx.font = '500 21px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "1.5px");
  ctx.fillText("1 TB · PCIe 4.0 · M.2 2280", 34, 204);

  ctx.fillStyle = "#888678";
  ctx.font = '500 15px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("MADE FOR JEFFREY · NO. 001", 34, 268);

  ctx.textAlign = "center";
  ctx.fillStyle = "#d98f55";
  ctx.font = 'italic 116px Georgia, "Times New Roman", serif';
  ctx.fillText("α", 452, 244);

  return toTexture(canvas);
}

/** Copper nameplate for the chipset cooler. */
export function createChipBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  const grad = ctx.createLinearGradient(0, 0, 512, 128);
  grad.addColorStop(0, "#efb57b");
  grad.addColorStop(1, "#b46c38");
  ctx.fillStyle = grad;
  roundedRectPath(ctx, 0, 0, 512, 128, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(35, 20, 9, 0.45)";
  ctx.lineWidth = 5;
  roundedRectPath(ctx, 9, 9, 494, 110, 9);
  ctx.stroke();

  ctx.fillStyle = "rgba(32, 18, 8, 0.9)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 48px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("AC · FABRIC", 256, 54);
  ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "4px");
  ctx.fillStyle = "rgba(32, 18, 8, 0.68)";
  ctx.fillText("SYSTEM INTERCONNECT", 256, 94);
  return toTexture(canvas);
}

/** Alpha emblem printed on the chipset fan hub. */
export function createFanHubTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createRadialGradient(98, 88, 10, 128, 128, 124);
  grad.addColorStop(0, "#2a3230");
  grad.addColorStop(1, "#101413");
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#d99156";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(241, 236, 225, 0.22)";
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#e4a468";
  ctx.font = 'italic 128px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("α", 128, 140);
  return toTexture(canvas);
}

/** Soft radial blob used as a contact shadow beneath the board. */
export function createShadowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.36)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return toTexture(canvas);
}
