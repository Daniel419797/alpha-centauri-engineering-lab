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
 * Full PCB artwork: matte solder mask, fibre-weave speckle, hatched copper pours,
 * routed signal and power buses, via fields, test pads, mounting rings, courtyard
 * outlines, reference designators, a 2D matrix code and the Alpha Centauri legend.
 * Mapped onto the board's top face.
 */
export function createPcbTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(PCB_W, PCB_H);
  const px = (x: number) => ((x + BOARD_W / 2) / BOARD_W) * PCB_W;
  const py = (z: number) => ((z + BOARD_D / 2) / BOARD_D) * PCB_H;
  const random = mulberry32(42);

  // --- base solder mask -----------------------------------------------------
  const base = ctx.createLinearGradient(0, 0, PCB_W, PCB_H);
  base.addColorStop(0, "#0c0f17");
  base.addColorStop(0.45, "#121724");
  base.addColorStop(1, "#090c13");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, PCB_W, PCB_H);

  // fibre-weave micro grid
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = "#7b8cb8";
  ctx.lineWidth = 1;
  for (let x = 0; x < PCB_W; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, PCB_H);
    ctx.stroke();
  }
  for (let y = 0; y < PCB_H; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PCB_W, y);
    ctx.stroke();
  }
  ctx.restore();

  // soft functional washes
  const wash = (x: number, z: number, radius: number, color: string) => {
    const g = ctx.createRadialGradient(px(x), py(z), 10, px(x), py(z), radius);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PCB_W, PCB_H);
  };
  wash(-1.8, -0.4, 760, "rgba(45, 88, 214, 0.22)");
  wash(-3.4, -3.6, 480, "rgba(230, 180, 70, 0.10)");
  wash(5.4, 2.8, 380, "rgba(80, 130, 240, 0.10)");
  wash(-6.2, 1.6, 300, "rgba(201, 58, 34, 0.05)");

  for (let i = 0; i < 4200; i += 1) {
    const x = random() * PCB_W;
    const y = random() * PCB_H;
    const size = 1 + random() * 1.8;
    ctx.fillStyle = random() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.075)";
    ctx.fillRect(x, y, size, size);
  }

  // --- helpers --------------------------------------------------------------
  type P = [number, number];
  const trace = (points: P[], width: number, color: string) => {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // etched shadow under each trace gives the mask depth
    ctx.beginPath();
    points.forEach(([x, z], index) => {
      if (index === 0) ctx.moveTo(px(x), py(z));
      else ctx.lineTo(px(x), py(z));
    });
    ctx.strokeStyle = "rgba(0, 0, 0, 0.42)";
    ctx.lineWidth = width + 2.2;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  const diffPair = (points: P[], offset: number, color: string) => {
    trace(
      points.map(([x, z]) => [x, z - offset] as P),
      1.9,
      color,
    );
    trace(
      points.map(([x, z]) => [x, z + offset] as P),
      1.9,
      color,
    );
  };
  const via = (x: number, z: number, radius = 4.2) => {
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius + 1.6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius, 0, Math.PI * 2);
    ctx.fillStyle = "#dcc06a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = "#080b11";
    ctx.fill();
  };
  const pad = (x: number, z: number, radius = 3) => {
    ctx.beginPath();
    ctx.arc(px(x), py(z), radius, 0, Math.PI * 2);
    ctx.fillStyle = "#e2c56f";
    ctx.fill();
  };
  const pour = (x1: number, z1: number, x2: number, z2: number, alpha: number) => {
    const X = px(x1);
    const Y = py(z1);
    const W = px(x2) - X;
    const H = py(z2) - Y;
    ctx.save();
    ctx.beginPath();
    ctx.rect(X, Y, W, H);
    ctx.clip();
    ctx.fillStyle = `rgba(48, 82, 170, ${alpha})`;
    ctx.fillRect(X, Y, W, H);
    ctx.strokeStyle = "rgba(115, 155, 255, 0.14)";
    ctx.lineWidth = 1.4;
    const step = 13;
    for (let d = -H; d < W + H; d += step) {
      ctx.beginPath();
      ctx.moveTo(X + d, Y);
      ctx.lineTo(X + d - H, Y + H);
      ctx.stroke();
    }
    ctx.restore();
  };

  const signal = "rgba(82, 124, 232, 0.44)";
  const signalBright = "rgba(118, 162, 255, 0.55)";
  const data = "rgba(92, 152, 240, 0.36)";
  const power = "rgba(236, 193, 82, 0.42)";
  const powerDim = "rgba(210, 164, 66, 0.26)";

  // --- copper pours underneath traces --------------------------------------
  pour(-5.9, -4.86, -0.8, -2.02, 0.12);
  pour(-0.7, -1.85, 3.55, 1.45, 0.07);
  pour(0.25, 1.7, 4.65, 4.12, 0.08);
  pour(-3.45, 1.55, -0.55, 3.72, 0.07);
  pour(4.65, 1.72, 6.65, 3.72, 0.09);
  pour(-6.95, 0.18, -5.7, 3.0, 0.04);

  // --- CPU to DIMM channel: 16 data lanes plus address pairs --------------
  for (let i = 0; i < 16; i += 1) {
    const z0 = -1.52 + i * 0.115;
    const jog = -0.34 + (i % 4) * 0.05;
    trace(
      [
        [-0.9, z0],
        [-0.52, z0],
        [-0.2, z0 + jog],
        [0.18, z0 + jog],
        [0.48, z0 + jog + 0.16],
        [0.78, z0 + jog + 0.16],
      ],
      2.1,
      i % 3 === 0 ? signalBright : signal,
    );
    via(-0.54, z0, 3.1);
    via(0.78, z0 + jog + 0.16, 3.1);
  }
  for (let i = 0; i < 5; i += 1) {
    const z0 = -1.92 + i * 0.1;
    diffPair(
      [
        [-0.9, z0],
        [-0.35, z0],
        [-0.05, z0 + 0.32],
        [0.52, z0 + 0.32],
        [0.84, z0 + 0.68],
      ],
      0.028,
      signalBright,
    );
  }
  // DIMM channel to the right edge
  for (let i = 0; i < 10; i += 1) {
    const x0 = 0.88 + i * 0.22;
    trace(
      [
        [x0, 1.36],
        [x0, 1.62],
        [x0 + 0.18, 1.8],
        [x0 + 0.18, 2.5],
      ],
      1.8,
      data,
    );
    via(x0 + 0.18, 2.5, 2.9);
  }

  // --- CPU to M.2 storage: 8 lanes with a small meander ----------------
  for (let i = 0; i < 8; i += 1) {
    const x0 = -3.38 + i * 0.2;
    trace(
      [
        [x0, 0.94],
        [x0, 1.22],
        [x0 + 0.16, 1.38],
        [x0 + 0.16, 1.82],
        [x0 + 0.3, 1.96],
        [x0 + 0.3, 2.12],
      ],
      2.1,
      i % 2 === 0 ? signalBright : signal,
    );
    via(x0, 1.22, 2.8);
  }

  // --- CPU to chipset / PCIe lanes with length matching --------------------
  for (let i = 0; i < 8; i += 1) {
    const z1 = 1.16 + i * 0.06;
    trace(
      [
        [-0.9, 0.42 + i * 0.03],
        [-0.55, 0.62 + i * 0.03],
        [-0.28, z1],
        [0.05, z1],
        [0.28, z1 + 0.22],
        [3.2, z1 + 0.22],
        [3.55, z1 + 0.5],
        [4.82, z1 + 0.5],
      ],
      2.0,
      i % 2 === 0 ? signalBright : signal,
    );
    via(4.82, z1 + 0.5, 3);
  }
  for (let i = 0; i < 10; i += 1) {
    const x0 = 0.12 + i * 0.085;
    trace(
      [
        [x0, 1.52],
        [x0, 1.76],
        [x0 + 0.2, 1.96],
      ],
      1.7,
      signalBright,
    );
    trace(
      [
        [x0 + 3.1, 1.52],
        [x0 + 3.1, 1.76],
        [x0 + 3.3, 1.96],
      ],
      1.7,
      signalBright,
    );
  }
  // PCIe lane hints between slots
  for (let i = 0; i < 9; i += 1) {
    const z0 = 2.28 + i * 0.07;
    trace(
      [
        [0.55, z0],
        [2.2 + i * 0.16, z0],
        [2.42 + i * 0.16, z0 + 0.14],
        [4.5 + i * 0.04, z0 + 0.14],
      ],
      1.7,
      i % 3 === 0 ? signalBright : data,
    );
  }
  // length-matching squiggle above the chipset
  for (let i = 0; i < 6; i += 1) {
    const z0 = -1.68 + i * 0.085;
    trace(
      [
        [3.72, z0],
        [4.15, z0],
        [4.28, z0 + 0.12],
        [4.5, z0 - 0.1],
        [4.72, z0 + 0.12],
        [4.95, z0],
        [5.35, z0],
      ],
      1.8,
      signalBright,
    );
    via(5.35, z0, 2.8);
  }

  // --- VRM power buses (thick, warm) ---------------------------------------
  for (let i = 0; i < 10; i += 1) {
    const x0 = -5.5 + i * 0.44;
    trace(
      [
        [x0, -3.12],
        [x0, -2.42],
        [x0 + 0.16, -2.26],
        [x0 + 0.16, -1.9],
      ],
      5.2,
      power,
    );
  }
  for (let i = 0; i < 6; i += 1) {
    const x0 = -1.15 + i * 0.2;
    trace(
      [
        [x0, -4.2],
        [x0, -4.72],
        [-4.4 + i * 0.5, -4.72],
        [-4.4 + i * 0.5, -4.5],
      ],
      6.4,
      power,
    );
  }
  trace(
    [
      [6.05, -3.28],
      [6.02, -4.55],
      [2.4, -4.65],
      [1.9, -4.4],
      [1.2, -4.4],
      [0.96, -4.15],
    ],
    8,
    "rgba(224, 176, 64, 0.36)",
  );
  for (let i = 0; i < 5; i += 1) {
    const z0 = -2.9 + i * 0.2;
    trace(
      [
        [5.75, z0],
        [4.8, z0],
        [4.55, z0 + 0.25],
        [4.2, z0 + 0.25],
      ],
      4.4,
      powerDim,
    );
  }

  // --- Rear I/O buses ------------------------------------------------------
  for (let i = 0; i < 6; i += 1) {
    const z0 = -1.64 + i * 0.12;
    diffPair(
      [
        [-3.44, z0],
        [-4.05, z0],
        [-4.3, z0 + 0.2],
        [-5.35, z0 + 0.2],
        [-5.62, z0 + 0.46],
        [-6.28, z0 + 0.46],
      ],
      0.026,
      i % 2 === 0 ? signalBright : signal,
    );
    via(-4.05, z0, 2.6);
  }
  for (let i = 0; i < 4; i += 1) {
    const x0 = -6.15 + i * 0.12;
    trace(
      [
        [x0 + 0.9, 0.46],
        [x0 + 0.55, 0.72],
        [x0 + 0.55, 1.34 + i * 0.1],
        [x0 + 0.8, 1.58 + i * 0.1],
      ],
      1.7,
      "rgba(226, 190, 110, 0.34)",
    );
  }
  // audio isolation dashed line (x = -5.7)
  ctx.save();
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = "rgba(244, 239, 226, 0.42)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(px(-5.72), py(0.2));
  ctx.lineTo(px(-5.72), py(2.95));
  ctx.stroke();
  ctx.restore();

  // --- SATA / headers / fan traces on the right edge ------------------------
  for (let i = 0; i < 4; i += 1) {
    diffPair(
      [
        [4.9, 3.9 + i * 0.06],
        [5.7, 3.9 + i * 0.06],
        [5.9, 3.7 + i * 0.08],
        [6.45, 3.7 + i * 0.08],
      ],
      0.022,
      signal,
    );
  }
  for (let i = 0; i < 4; i += 1) {
    trace(
      [
        [5.95, -4.1 - i * 0.07],
        [6.25, -4.3 - i * 0.07],
        [6.55, -4.3 - i * 0.07],
        [6.8, -4.55 - i * 0.07],
      ],
      1.8,
      i === 0 ? signalBright : data,
    );
  }
  // front panel / USB header buses along the bottom
  for (let i = 0; i < 6; i += 1) {
    const x0 = -5.7 + i * 0.18;
    trace(
      [
        [x0, 2.92],
        [x0, 2.5],
        [x0 + 0.2, 2.3],
        [x0 + 0.2, 1.85],
      ],
      1.7,
      data,
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const z0 = 4.0 + i * 0.055;
    trace(
      [
        [3.9, z0],
        [4.35, z0],
        [4.55, z0 - 0.16],
        [4.95, z0 - 0.16],
      ],
      1.7,
      signal,
    );
    via(4.95, z0 - 0.16, 2.6);
  }
  // board-wide spare routes for density
  for (let i = 0; i < 26; i += 1) {
    const sx = -6.45 + random() * 12.9;
    const sz = -4.5 + random() * 9;
    const len = 0.35 + random() * 1.1;
    const up = random() > 0.5 ? 1 : -1;
    trace(
      [
        [sx, sz],
        [sx + len * 0.55, sz],
        [sx + len * 0.55 + 0.18, sz + up * 0.18],
        [sx + len, sz + up * 0.18],
      ],
      1.5,
      random() > 0.72 ? powerDim : data,
    );
  }

  // --- vias: signal ends, field clusters, edge stitching ------------------
  for (let i = 0; i < 110; i += 1) {
    const x = -6.7 + random() * 13.4;
    const z = -4.7 + random() * 9.4;
    via(x, z, 2.3 + random() * 1.1);
  }
  // via fence around the CPU socket
  for (let i = 0; i < 11; i += 1) {
    via(-3.38 + i * 0.24, -1.86, 3);
    via(-3.38 + i * 0.24, 1.02, 3);
  }
  for (let i = 0; i < 9; i += 1) {
    via(-3.62, -1.58 + i * 0.3, 3);
    via(-0.78, -1.58 + i * 0.3, 3);
  }
  for (let i = 0; i < 64; i += 1) {
    via(0.42 + i * 0.002 + (i % 16) * 0.26, 1.65 + Math.floor(i / 16) * 0.72 + (i % 3) * 0.03, 2.4);
  }
  // stitching vias around the perimeter
  for (let i = 0; i <= 28; i += 1) {
    via(-6.82 + (i * 13.64) / 28, -4.82, 2.4);
    via(-6.82 + (i * 13.64) / 28, 4.82, 2.4);
  }
  for (let i = 1; i < 20; i += 1) {
    via(-6.82, -4.82 + (i * 9.64) / 20, 2.4);
    via(6.82, -4.82 + (i * 9.64) / 20, 2.4);
  }
  // gold test pads and fiducials
  for (let i = 0; i < 46; i += 1) {
    pad(-6.4 + random() * 12.8, -4.4 + random() * 8.8, 2 + random() * 1.6);
  }
  [
    [-6.62, -4.55],
    [4.32, -4.62],
    [4.16, 4.58],
  ].forEach(([x, z]) => {
    ctx.beginPath();
    ctx.arc(px(x), py(z), 12, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(236, 208, 120, 0.75)";
    ctx.lineWidth = 3;
    ctx.stroke();
    pad(x, z, 5);
  });

  // --- 2D matrix code -------------------------------------------------------
  const codeX = px(5.58);
  const codeY = py(-4.42);
  const cell = 5;
  ctx.fillStyle = "rgba(244, 239, 226, 0.72)";
  for (let row = 0; row < 12; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const edge = row === 0 || col === 0;
      const solidLeft = col === 0 && row <= 5;
      const solidBottom = row === 11 && col <= 5;
      const value = edge ? solidLeft || solidBottom || row === 0 || col === 0 : random() > 0.5;
      if (value) {
        ctx.fillRect(codeX + col * cell, codeY + row * cell, cell - 1, cell - 1);
      }
    }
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
    for (let k = 0; k < 4; k += 1) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      pad(x + Math.cos(a) * 0.34, z + Math.sin(a) * 0.34, 4.5);
    }
    ctx.beginPath();
    ctx.arc(px(x), py(z), 30, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), 26, 0, Math.PI * 2);
    ctx.fillStyle = "#e2c05a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), 17, 0, Math.PI * 2);
    ctx.fillStyle = "#070a10";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px(x), py(z), 10, 0, Math.PI * 2);
    ctx.fillStyle = "#1c202a";
    ctx.fill();
  });

  // --- silkscreen -----------------------------------------------------------
  const silk = "rgba(244, 239, 226, 0.68)";
  const silkDim = "rgba(244, 239, 226, 0.4)";
  const silkFaint = "rgba(244, 239, 226, 0.26)";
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
      rotate?: number;
    } = {},
  ) => {
    ctx.save();
    ctx.translate(px(x), py(z));
    if (options.rotate) ctx.rotate(options.rotate);
    ctx.font = `${options.weight ?? "500"} ${size}px ${options.font ?? '"JetBrains Mono", Consolas, monospace'}`;
    ctx.fillStyle = options.color ?? silk;
    ctx.textAlign = options.align ?? "center";
    ctx.textBaseline = options.baseline ?? "middle";
    setLetterSpacing(c, options.spacing ?? "1.5px");
    ctx.fillText(value, 0, 0);
    ctx.restore();
  };
  const court = (x1: number, z1: number, x2: number, z2: number, dashed = false) => {
    ctx.save();
    if (dashed) ctx.setLineDash([7, 6]);
    ctx.strokeStyle = silkDim;
    ctx.lineWidth = 2;
    roundedRectPath(ctx, px(x1), py(z1), px(x2) - px(x1), py(z2) - py(z1), 10);
    ctx.stroke();
    ctx.restore();
  };

  // Component courtyards
  court(-3.58, -1.78, -0.82, 0.98);
  court(-3.38, 1.68, -0.62, 2.72);
  court(-3.38, 2.78, -0.62, 3.82);
  court(4.78, 1.88, 6.52, 3.62);
  court(-5.98, -4.82, -0.78, -2.02);
  court(-1.28, -4.82, 0.16, -4.08);
  court(6.14, -3.68, 6.92, -1.32);
  court(-6.98, 0.16, -5.62, 3.0, true);
  court(6.2, 2.1, 6.98, 4.12);
  for (const x of [0.75, 1.6, 2.45, 3.3]) {
    court(x - 0.19, -2.86, x + 0.19, 1.42);
  }
  for (const [start, z, length] of [
    [0.5, 2.05, 3.9],
    [0.5, 2.95, 1.7],
    [0.5, 3.85, 0.95],
  ] as const) {
    court(start - 0.22, z - 0.26, start + length + 0.22, z + 0.26);
  }
  // corner ticks and orientation arrows
  for (let i = 0; i < 4; i += 1) {
    const cx = i % 2 === 0 ? 0.7 : 6.0;
    const cz = i < 2 ? 0.35 : 4.25;
    ctx.strokeStyle = silkFaint;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px(cx), py(cz));
    ctx.lineTo(px(cx + 0.22), py(cz));
    ctx.moveTo(px(cx), py(cz));
    ctx.lineTo(px(cx), py(cz + 0.22));
    ctx.stroke();
  }

  // Top-right legend block
  label("ALPHA CENTAURI", 4.7, -3.42, 26, {
    weight: "700",
    spacing: "4px",
    color: "rgba(244, 239, 226, 0.76)",
    font: "Manrope, Arial, sans-serif",
  });
  label("ENGINEERING DIVISION · AC-01 REV 2.6", 4.7, -3.16, 13, { spacing: "2px", color: silkDim });
  label("DESIGNED FOR SCHEMA OVERLORD · NO. 001", 4.7, -2.88, 12, { spacing: "1.8px", color: silkDim });
  ctx.strokeStyle = "rgba(242, 201, 76, 0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px(2.7), py(-2.66));
  ctx.lineTo(px(6.7), py(-2.66));
  ctx.stroke();

  // α emblem
  ctx.save();
  ctx.translate(px(4.75), py(-4.18));
  ctx.strokeStyle = "rgba(244, 239, 226, 0.34)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(244, 239, 226, 0.46)";
  ctx.font = 'italic 112px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("α", 0, 8);
  ctx.restore();
  // actually place emblem clear of the mounting hole
  ctx.save();
  ctx.translate(px(4.75), py(-4.18));
  ctx.fillStyle = "rgba(9, 12, 19, 0.86)";
  ctx.beginPath();
  ctx.arc(0, 0, 112, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 239, 226, 0.38)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(244, 239, 226, 0.5)";
  ctx.font = 'italic 112px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("α", 0, 8);
  ctx.restore();

  // Reference designators and slot labels
  label("CPU0", -3.86, 1.18, 15, { spacing: "2px", align: "left" });
  label("LGA-AC01", -2.2, 1.32, 11, { spacing: "1.5px", color: silkDim });
  label("VRM · 8+2 PHASE", -2.1, -4.98, 12, { spacing: "1.5px", color: silkDim });
  label("REAR_IO", -6.45, 0.4, 12, { spacing: "1.5px", color: silkDim });
  label("M2_1 · PCIE 5.0 x4 · 2280", -2.0, 2.76, 11, { spacing: "1.2px", color: silkDim });
  label("M2_2 · PCIE 4.0 x4 · 2280", -2.0, 3.86, 11, { spacing: "1.2px", color: silkDim });
  label("FCH · FABRIC", 5.65, 3.82, 12, { spacing: "1.5px", color: silkDim });
  label("PCIE_X16_1", 3.95, 2.38, 11, { spacing: "1.4px", color: silkDim, align: "right" });
  label("PCIE_X4_1", 1.84, 3.28, 11, { spacing: "1.4px", color: silkDim, align: "right" });
  label("PCIE_X1_1", 1.12, 4.16, 11, { spacing: "1.4px", color: silkDim, align: "right" });
  label("AUDIO", -6.3, 2.68, 12, { spacing: "1.6px", color: silkDim });
  label("F_PANEL", -5.85, 3.5, 11, { spacing: "1.4px", color: silkDim });
  label("USB_2_0", -2.9, 4.54, 11, { spacing: "1.4px", color: silkDim });
  label("USB_3_0", 4.85, 4.68, 11, { spacing: "1.4px", color: silkDim });
  label("CMOS", -4.35, 4.62, 11, { spacing: "1.4px", color: silkDim });
  label("BIOS", -4.65, 1.86, 11, { spacing: "1.4px", color: silkDim });
  label("ATX_24P", 6.03, -3.84, 11, { spacing: "1.4px", color: silkDim, rotate: -Math.PI / 2 });
  label("EPS_8P", -1.78, -4.5, 11, { spacing: "1.4px", color: silkDim, align: "right" });
  label("SATA_1", 6.62, 2.16, 10, { spacing: "1px", color: silkDim });
  label("SATA_2", 6.62, 2.56, 10, { spacing: "1px", color: silkDim });
  label("SATA_3", 6.62, 2.96, 10, { spacing: "1px", color: silkDim });
  label("SATA_4", 6.62, 3.36, 10, { spacing: "1px", color: silkDim });
  label("SATA_5", 6.62, 3.76, 10, { spacing: "1px", color: silkDim });
  label("FAN_CPU", 5.86, -3.94, 10, { spacing: "1px", color: silkDim, align: "right" });
  label("SYS_FAN1", 6.66, -0.76, 10, { spacing: "1px", color: silkDim, rotate: -Math.PI / 2 });
  label("SYS_FAN2", 6.66, 4.46, 10, { spacing: "1px", color: silkDim, rotate: -Math.PI / 2 });
  label("ARGB_1", 6.26, -4.64, 10, { spacing: "1px", color: silkDim });
  label("QCODE", 5.56, -4.86, 10, { spacing: "1px", color: silkDim });
  label("U7", -4.28, 1.02, 10, { color: silkFaint });
  label("U12", -4.86, 2.74, 10, { color: silkFaint });
  label("U3", -5.86, 1.16, 10, { color: silkFaint });
  label("L1-L8", -5.86, -3.66, 10, { color: silkFaint });
  label("C1-C13", -5.86, -2.42, 10, { color: silkFaint });
  label("TPM", 4.3, 4.42, 10, { color: silkFaint });

  const dimmLabels = ["DDR5_A1", "DDR5_A2", "DDR5_B1", "DDR5_B2"];
  [0.75, 1.6, 2.45, 3.3].forEach((x, index) => {
    label(dimmLabels[index], x - 0.26, -2.98, 11, {
      color: silkDim,
      align: "left",
      rotate: -Math.PI / 2,
      spacing: "1.2px",
    });
  });

  // Dedication
  ctx.save();
  ctx.translate(px(5.2), py(4.55));
  ctx.font = 'italic 36px Georgia, "Times New Roman", serif';
  ctx.fillStyle = "rgba(244, 239, 226, 0.58)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("made for Jeffrey", 0, 0);
  ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = "rgba(242, 201, 76, 0.72)";
  setLetterSpacing(c, "3px");
  ctx.fillText("CHRISTMAS 2026 · α", 0, 30);
  ctx.restore();
  label("AC01-1226-001", 6.0, -4.66, 9, { spacing: "1px", color: silkFaint, align: "left" });

  // Board edge highlight
  ctx.strokeStyle = "rgba(244, 239, 226, 0.12)";
  ctx.lineWidth = 6;
  roundedRectPath(ctx, 4, 4, PCB_W - 8, PCB_H - 8, 22);
  ctx.stroke();

  return toTexture(canvas);
}

/** Dark laser-etched markings printed on the CPU heat spreader. */
export function createIhsTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  const ink = "rgba(10, 13, 20, 0.82)";
  const soft = "rgba(10, 13, 20, 0.5)";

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

  // small matrix block and batch line
  ctx.fillStyle = "rgba(10, 13, 20, 0.55)";
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      if ((r * 7 + c * 3) % 5 < 2) ctx.fillRect(84 + c * 6, 438 + r * 6, 4, 4);
    }
  }
  ctx.textAlign = "left";
  ctx.font = '500 13px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "1.5px");
  ctx.fillText("BATCH 2026.12 · LGA-AC01 · 5.4 GHz", 132, 454);

  return toTexture(canvas);
}

/** Brushed-gunmetal DIMM badge with gold lettering. */
export function createRamBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#3a3f4a");
  grad.addColorStop(0.45, "#23272f");
  grad.addColorStop(1, "#161920");
  ctx.fillStyle = grad;
  roundedRectPath(ctx, 0, 0, 512, 256, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(226, 192, 90, 0.65)";
  ctx.lineWidth = 5;
  roundedRectPath(ctx, 12, 12, 488, 232, 14);
  ctx.stroke();

  // Brushed metal streaks.
  const random = mulberry32(7);
  for (let i = 0; i < 130; i += 1) {
    const y = random() * 256;
    ctx.strokeStyle = random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (random() - 0.5) * 6);
    ctx.stroke();
  }

  ctx.fillStyle = "#e9c968";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 82px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "3px");
  ctx.fillText("AC·DDR5", 256, 100);
  ctx.font = '600 23px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "5px");
  ctx.fillStyle = "rgba(244, 239, 226, 0.86)";
  ctx.fillText("ALPHA CENTAURI", 256, 170);
  ctx.font = '500 17px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "3px");
  ctx.fillStyle = "rgba(244, 239, 226, 0.5)";
  ctx.fillText("32GB · 5600 MT/s · CL36", 256, 206);
  return toTexture(canvas);
}

/** Label for the NVMe drive's copper heat spreader. */
export function createSsdLabelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 310);
  ctx.fillStyle = "#151820";
  roundedRectPath(ctx, 0, 0, 512, 310, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(242, 201, 76, 0.45)";
  ctx.lineWidth = 4;
  roundedRectPath(ctx, 8, 8, 496, 294, 12);
  ctx.stroke();
  ctx.fillStyle = "#e2c05a";
  ctx.fillRect(9, 9, 494, 7);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f2c94c";
  ctx.font = '600 22px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("ALPHA CENTAURI", 34, 62);

  ctx.fillStyle = "#f4efe2";
  ctx.font = '700 68px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "1px");
  ctx.fillText("NVMe SSD", 32, 130);

  ctx.strokeStyle = "rgba(244, 239, 226, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 172);
  ctx.lineTo(478, 172);
  ctx.stroke();

  ctx.fillStyle = "#a8a49a";
  ctx.font = '500 21px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "1.5px");
  ctx.fillText("2 TB · PCIe 5.0 · M.2 2280", 34, 204);

  ctx.fillStyle = "#8b887e";
  ctx.font = '500 15px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("MADE FOR JEFFREY · NO. 001", 34, 268);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e2c05a";
  ctx.font = 'italic 116px Georgia, "Times New Roman", serif';
  ctx.fillText("α", 452, 244);

  return toTexture(canvas);
}

/** Copper nameplate for the chipset cooler. */
export function createChipBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  const grad = ctx.createLinearGradient(0, 0, 512, 128);
  grad.addColorStop(0, "#f4d372");
  grad.addColorStop(0.45, "#e2c05a");
  grad.addColorStop(1, "#b08a28");
  ctx.fillStyle = grad;
  roundedRectPath(ctx, 0, 0, 512, 128, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 22, 8, 0.45)";
  ctx.lineWidth = 5;
  roundedRectPath(ctx, 9, 9, 494, 110, 9);
  ctx.stroke();

  ctx.fillStyle = "rgba(24, 19, 7, 0.9)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 48px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("AC · FABRIC", 256, 54);
  ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "4px");
  ctx.fillStyle = "rgba(24, 19, 7, 0.68)";
  ctx.fillText("SYSTEM INTERCONNECT", 256, 94);
  return toTexture(canvas);
}

/** Alpha emblem printed on the chipset fan hub. */
export function createFanHubTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createRadialGradient(98, 88, 10, 128, 128, 124);
  grad.addColorStop(0, "#343a46");
  grad.addColorStop(0.55, "#1a1e26");
  grad.addColorStop(1, "#0c0f15");
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  // concentric brushed rings
  for (let r = 18; r < 112; r += 9) {
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#e2c05a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(244, 239, 226, 0.22)";
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#e2c05a";
  ctx.font = 'italic 128px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("α", 128, 140);
  return toTexture(canvas);
}

/** Amber POST-code readout on the motherboard. */
export function createQCodeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(160, 80);
  ctx.fillStyle = "#07090d";
  ctx.fillRect(0, 0, 160, 80);
  ctx.strokeStyle = "rgba(244,239,226,0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 154, 74);
  ctx.fillStyle = "#f2a53c";
  ctx.font = '700 52px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A0", 80, 42);
  return toTexture(canvas);
}

/** Brushed graphic for the showcase GPU backplate. */
export function createGpuBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 256);
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, "#191c23");
  grad.addColorStop(0.5, "#22262f");
  grad.addColorStop(1, "#111419");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);
  const random = mulberry32(19);
  for (let i = 0; i < 240; i += 1) {
    const y = random() * 256;
    ctx.strokeStyle = random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + (random() - 0.5) * 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#e2c05a";
  ctx.fillRect(52, 108, 8, 44);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(244, 239, 226, 0.92)";
  ctx.font = '700 58px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("ALPHA CENTAURI", 84, 118);
  ctx.fillStyle = "rgba(226, 192, 90, 0.92)";
  ctx.font = '600 24px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "5px");
  ctx.fillText("AC · 4090 · OBSERVATORY EDITION", 86, 172);
  // geometric engraving lines
  ctx.strokeStyle = "rgba(244, 239, 226, 0.14)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(700 + i * 26, 52);
    ctx.lineTo(820 + i * 26, 204);
    ctx.stroke();
  }
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(244, 239, 226, 0.5)";
  ctx.font = '500 18px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("MADE FOR JEFFREY · 001", 976, 218);
  return toTexture(canvas);
}

/** Top-cap badge for the tower CPU cooler. */
export function createCoolerBadgeTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#2e333d");
  grad.addColorStop(0.5, "#20242c");
  grad.addColorStop(1, "#12151b");
  ctx.fillStyle = grad;
  roundedRectPath(ctx, 0, 0, 512, 512, 30);
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 239, 226, 0.18)";
  ctx.lineWidth = 4;
  roundedRectPath(ctx, 16, 16, 480, 480, 22);
  ctx.stroke();
  // concentric lathe rings
  for (let r = 70; r < 240; r += 26) {
    ctx.strokeStyle = `rgba(255,255,255,${0.045 + (r % 52 === 0 ? 0.03 : 0)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(226, 192, 90, 0.75)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 256, 190, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#e2c05a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'italic 128px Georgia, "Times New Roman", serif';
  ctx.fillText("α", 256, 236);
  ctx.fillStyle = "rgba(244, 239, 226, 0.9)";
  ctx.font = '700 34px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "5px");
  ctx.fillText("ALPHA CENTAURI", 256, 372);
  ctx.fillStyle = "rgba(244, 239, 226, 0.5)";
  ctx.font = '500 17px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "3px");
  ctx.fillText("AC-01 TOWER · OBSERVATORY", 256, 410);
  return toTexture(canvas);
}

/** Label on the PSU shroud window and PSU side. */
export function createPsuLabelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = "#15181e";
  roundedRectPath(ctx, 0, 0, 512, 256, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(226, 192, 90, 0.55)";
  ctx.lineWidth = 4;
  roundedRectPath(ctx, 10, 10, 492, 236, 10);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4efe2";
  ctx.font = '700 66px Manrope, Arial, sans-serif';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("AC-850G", 34, 86);
  ctx.fillStyle = "#e2c05a";
  ctx.font = '600 23px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "4px");
  ctx.fillText("850 W · 80 PLUS GOLD", 36, 146);
  ctx.fillStyle = "rgba(244, 239, 226, 0.55)";
  ctx.font = '500 17px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(ctx, "2px");
  ctx.fillText("FULLY MODULAR · MADE FOR JEFFREY", 36, 190);
  ctx.fillStyle = "#e2c05a";
  ctx.font = 'italic 96px Georgia, "Times New Roman", serif';
  ctx.textAlign = "right";
  ctx.fillText("α", 470, 184);
  return toTexture(canvas);
}

/** Soft diagonal reflection streaks for the tempered-glass side panel. */
export function createGlassTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  const streak = (x: number, width: number, alpha: number) => {
    const g = ctx.createLinearGradient(x, 0, x + width, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, `rgba(210, 228, 255, ${alpha})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + width, 0);
    ctx.lineTo(x + width - 190, 512);
    ctx.lineTo(x - 190, 512);
    ctx.closePath();
    ctx.fill();
  };
  streak(250, 46, 0.16);
  streak(332, 16, 0.12);
  streak(110, 22, 0.07);
  return toTexture(canvas);
}

/** Long printed strip for the showcase GPU shroud edge. */
export function createGpuStripTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 64);
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, "#111419");
  grad.addColorStop(0.5, "#1d212a");
  grad.addColorStop(1, "#0f1217");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = "#e2c05a";
  ctx.fillRect(16, 14, 5, 36);
  ctx.strokeStyle = "rgba(244, 239, 226, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(1024, 3);
  ctx.moveTo(0, 61);
  ctx.lineTo(1024, 61);
  ctx.stroke();
  const c = ctx as DrawCtx;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4efe2";
  ctx.textAlign = "left";
  ctx.font = '700 30px Manrope, Arial, sans-serif';
  setLetterSpacing(c, "4px");
  ctx.fillText("ALPHA CENTAURI", 40, 34);
  ctx.textAlign = "right";
  ctx.fillStyle = "#e2c05a";
  ctx.font = '600 17px "JetBrains Mono", Consolas, monospace';
  setLetterSpacing(c, "3px");
  ctx.fillText("AC-4090 · OBSERVATORY EDITION", 1004, 34);
  return toTexture(canvas);
}

/**
 * Woven sleeving artwork for braided PSU and riser cables. Light cream and dark
 * graphite variants keep the interior readable against the matte case panels.
 */
export function createBraidedTexture(light = true): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 128);
  const base = light ? "#b9b09d" : "#24272f";
  const sheen = light ? "rgba(244, 239, 226, 0.55)" : "rgba(150, 160, 180, 0.28)";
  const shade = light ? "rgba(48, 42, 32, 0.32)" : "rgba(0, 0, 0, 0.5)";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  for (let d = -128; d < 256; d += step) {
    ctx.strokeStyle = sheen;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + 128, 128);
    ctx.stroke();
    ctx.strokeStyle = shade;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(d + 128, 0);
    ctx.lineTo(d, 128);
    ctx.stroke();
  }
  // small horizontal binding stitches
  ctx.strokeStyle = shade;
  ctx.lineWidth = 2;
  for (let y = 8; y < 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  const texture = toTexture(canvas, 4);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 2);
  return texture;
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
