import type { HardwareId } from "@/components/hardware-data";
import { ATLAS_BY_ID } from "@/lib/atlas-data";

const INK = "#141310";
const PANEL = "#201d16";
const PANEL_LIGHT = "#2a261d";
const CREAM = "#f4efe2";
const LINE = "rgba(244,239,226,0.24)";
const MUTED = "rgba(244,239,226,0.56)";
const COBALT = "#5c8dff";
const YELLOW = "#f2c94c";
const VERMILION = "#e0603f";

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily="var(--font-manrope), sans-serif"
      fontSize="9.5"
      fontWeight="600"
      letterSpacing="0.6"
      fill={MUTED}
    >
      {children}
    </text>
  );
}

function CpuArt() {
  return (
    <>
      <defs>
        <linearGradient id="cpuSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4efe2" />
          <stop offset="48%" stopColor="#c2bbaa" />
          <stop offset="100%" stopColor="#8e887a" />
        </linearGradient>
      </defs>

      <g fill="none" stroke={COBALT} strokeWidth="1.4" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`l${i}`} d={`M124 ${188 + i * 18} H86 V${150 + i * 18} H52`} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`r${i}`} d={`M396 ${188 + i * 18} H434 V${236 + i * 18} H468`} />
        ))}
      </g>
      <g fill={COBALT}>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={`lc${i}`} cx="52" cy={150 + i * 18} r="3" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={`rc${i}`} cx="468" cy={236 + i * 18} r="3" />
        ))}
      </g>

      <rect x="122" y="122" width="276" height="276" rx="20" fill={INK} stroke={LINE} strokeWidth="1.4" />
      {[...Array(9)].map((_, i) => (
        <g key={i}>
          {[...Array(9)].map((__, j) => {
            if (i > 0 && i < 8 && j > 0 && j < 8) return null;
            return (
              <circle
                key={j}
                cx={146 + j * 28.5}
                cy={146 + i * 28.5}
                r="4"
                fill={YELLOW}
                opacity={i === 0 || i === 8 || j === 0 || j === 8 ? 0.72 : 0}
              />
            );
          })}
        </g>
      ))}
      <rect x="176" y="176" width="168" height="168" rx="10" fill={PANEL_LIGHT} stroke={LINE} strokeWidth="1.2" />
      <rect x="194" y="194" width="132" height="132" rx="12" fill="url(#cpuSteel)" stroke="rgba(20,19,16,0.55)" strokeWidth="1.4" />
      <path d="M212 246h96M212 268h96M240 220v80M280 220v80" stroke="rgba(20,19,16,0.35)" strokeWidth="1" fill="none" />
      <circle cx="260" cy="260" r="24" fill="none" stroke="rgba(20,19,16,0.5)" strokeWidth="1.2" />
      <text
        x="260"
        y="267"
        textAnchor="middle"
        fontFamily="var(--font-instrument-serif), Georgia, serif"
        fontStyle="italic"
        fontSize="27"
        fill="#1a1813"
      >
        α
      </text>
      <circle cx="194" cy="186" r="6" fill={COBALT} />
      <circle cx="424" cy="394" r="5" fill={VERMILION} />
      <Label x={260} y={444}>
        AC-01 · LGA-style socket · IHS
      </Label>
    </>
  );
}

function MemoryArt() {
  return (
    <>
      <defs>
        <linearGradient id="ramStick" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2c271d" />
          <stop offset="100%" stopColor="#17150f" />
        </linearGradient>
      </defs>
      {[0, 1].map((index) => {
        const x = index === 0 ? 166 : 294;
        return (
          <g key={index} transform={`rotate(${index === 0 ? -3 : 3} ${x + 30} 260)`}>
            <rect x={x} y="62" width="60" height="392" rx="8" fill="url(#ramStick)" stroke={LINE} strokeWidth="1.3" />
            <rect x={x + 8} y="80" width="44" height="34" rx="4" fill={YELLOW} />
            <text
              x={x + 30}
              y="102"
              textAnchor="middle"
              fontFamily="var(--font-manrope), sans-serif"
              fontSize="9"
              fontWeight="700"
              fill={INK}
            >
              AC-DDR5
            </text>
            {[...Array(8)].map((_, chip) => (
              <g key={chip}>
                <rect x={x + 7} y={132 + chip * 36} width="46" height="27" rx="3" fill={PANEL} stroke={LINE} />
                <path d={`M${x + 13} ${146 + chip * 36}h34`} stroke={COBALT} strokeWidth="1.2" strokeLinecap="round" />
                <circle cx={x + 44} cy={140 + chip * 36} r="2" fill={YELLOW} />
              </g>
            ))}
            {[...Array(14)].map((_, pin) => (
              <rect key={pin} x={x + 5 + pin * 3.7} y="440" width="2.2" height="14" rx="1" fill={YELLOW} opacity="0.85" />
            ))}
          </g>
        );
      })}
      <g fill="none" stroke={COBALT} strokeWidth="1.3">
        <path d="M256 300 H226" strokeDasharray="4 5" />
        <path d="M304 300 H334" strokeDasharray="4 5" />
      </g>
      <circle cx="280" cy="300" r="11" fill={INK} stroke={YELLOW} strokeWidth="1.5" />
      <circle cx="280" cy="300" r="4" fill={YELLOW} />
      <Label x={260} y={484}>
        AC-DDR5 · dual channel · 2 of 4 slots
      </Label>
    </>
  );
}

function StorageArt() {
  return (
    <>
      <defs>
        <linearGradient id="ssdBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2c271d" />
          <stop offset="100%" stopColor="#17150f" />
        </linearGradient>
        <linearGradient id="ssdGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f7d766" />
          <stop offset="100%" stopColor="#e3b53a" />
        </linearGradient>
      </defs>
      <g transform="rotate(-16 260 260)">
        <rect x="76" y="192" width="376" height="132" rx="12" fill="url(#ssdBody)" stroke={LINE} strokeWidth="1.4" />
        <g fill="url(#ssdGold)">
          {[...Array(11)].map((_, i) => (
            <rect key={i} x={84 + i * 8.5} y="206" width="5" height="104" rx="1.5" />
          ))}
        </g>
        <rect x="178" y="206" width="9" height="104" fill={INK} />
        <rect x="204" y="214" width="76" height="88" rx="6" fill={PANEL_LIGHT} stroke={LINE} />
        <text
          x="242"
          y="262"
          textAnchor="middle"
          fontFamily="var(--font-manrope), sans-serif"
          fontSize="9"
          fontWeight="700"
          fill={CREAM}
        >
          Controller
        </text>
        <path d="M218 278h48M242 250v40" stroke={COBALT} strokeWidth="1.3" fill="none" />
        <rect x="298" y="214" width="62" height="42" rx="5" fill={PANEL} stroke={LINE} />
        <rect x="298" y="264" width="62" height="38" rx="5" fill={PANEL} stroke={LINE} />
        <rect x="376" y="214" width="52" height="88" rx="5" fill={PANEL} stroke={LINE} />
        <g fontFamily="var(--font-manrope), sans-serif" fontSize="7.5" fontWeight="600" fill={MUTED}>
          <text x="329" y="239" textAnchor="middle">
            NAND
          </text>
          <text x="329" y="287" textAnchor="middle">
            NAND
          </text>
          <text x="402" y="262" textAnchor="middle">
            DRAM
          </text>
        </g>
        <path d="M288 254 H298 M360 235 H376 M360 283 H376" stroke={COBALT} strokeWidth="1.2" />
        <circle cx="418" cy="226" r="5" fill={VERMILION} />
        <text
          x="260"
          y="164"
          textAnchor="middle"
          fontFamily="var(--font-manrope), sans-serif"
          fontSize="9.5"
          fontWeight="600"
          fill={MUTED}
        >
          M.2 2280 · PCIe ×4
        </text>
      </g>
      <Label x={260} y={480}>
        NVMe controller · NAND flash · committed
      </Label>
    </>
  );
}

function FabricArt() {
  const lanes = [
    "M328 236 H420",
    "M328 260 H448",
    "M328 284 H420",
    "M192 236 H100",
    "M192 260 H72",
    "M192 284 H100",
    "M236 328 V420",
    "M260 328 V448",
    "M284 328 V420",
  ];
  return (
    <>
      <defs>
        <linearGradient id="fabBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2d281d" />
          <stop offset="100%" stopColor="#17150f" />
        </linearGradient>
      </defs>
      {lanes.map((d, index) => (
        <g key={d}>
          <path d={d} fill="none" stroke={LINE} strokeWidth="1.4" />
          <path
            d={d}
            fill="none"
            stroke={COBALT}
            strokeWidth="1.6"
            strokeDasharray="5 26"
            className="atlas-pulse"
            style={{ animationDelay: `${index * 0.28}s` }}
          />
        </g>
      ))}
      {[236, 260, 284].map((y) => (
        <g key={y}>
          <circle cx="420" cy={y} r="5" fill={INK} stroke={YELLOW} strokeWidth="1.4" />
          <circle cx="100" cy={y} r="5" fill={INK} stroke={YELLOW} strokeWidth="1.4" />
        </g>
      ))}
      {[236, 260, 284].map((x) => (
        <circle key={x} cx={x} cy="420" r="5" fill={INK} stroke={YELLOW} strokeWidth="1.4" />
      ))}
      <rect x="176" y="176" width="168" height="168" rx="14" fill="url(#fabBody)" stroke={LINE} strokeWidth="1.4" />
      <path
        d="M196 198h128M196 218h128M196 238h128M196 258h128M196 278h128M196 298h128M196 318h128"
        stroke="rgba(244,239,226,0.16)"
        strokeWidth="1.1"
      />
      <path
        d="M196 198v120M226 198v120M256 198v120M286 198v120M316 198v120"
        stroke="rgba(244,239,226,0.12)"
        strokeWidth="1"
      />
      <circle cx="260" cy="260" r="34" fill={INK} stroke={COBALT} strokeWidth="1.6" />
      <text
        x="260"
        y="265"
        textAnchor="middle"
        fontFamily="var(--font-manrope), sans-serif"
        fontSize="11"
        fontWeight="700"
        fill={COBALT}
      >
        Hub
      </text>
      <circle cx="260" cy="216" r="4" fill={VERMILION} />
      <Label x={260} y={472}>
        Chipset fabric · PCIe · USB · storage links
      </Label>
    </>
  );
}

function IoArt() {
  return (
    <>
      <defs>
        <linearGradient id="ioPlate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e6dfcf" />
          <stop offset="48%" stopColor="#a8a191" />
          <stop offset="100%" stopColor="#716b5e" />
        </linearGradient>
      </defs>
      <rect x="80" y="148" width="360" height="224" rx="18" fill="url(#ioPlate)" stroke="rgba(20,19,16,0.55)" strokeWidth="1.4" />
      <rect x="94" y="162" width="332" height="196" rx="11" fill={INK} stroke="rgba(244,239,226,0.1)" />
      {/* USB-C */}
      <rect x="116" y="180" width="68" height="26" rx="13" fill="#0e0d0a" stroke={COBALT} strokeWidth="1.5" />
      <rect x="132" y="189" width="36" height="8" rx="4" fill="rgba(244,239,226,0.4)" />
      {/* USB-A x2 */}
      {[226, 302].map((x) => (
        <g key={x}>
          <rect x={x} y="180" width="54" height="28" rx="3" fill="#0e0d0a" stroke={LINE} />
          <rect x={x + 9} y="187" width="36" height="14" rx="1.5" fill={COBALT} opacity="0.65" />
          <path d={`M${x + 9} 192h36`} stroke="rgba(244,239,226,0.45)" strokeWidth="1" />
        </g>
      ))}
      {/* RJ45 */}
      <rect x="116" y="234" width="72" height="64" rx="5" fill="#0e0d0a" stroke={LINE} />
      <path d="M132 250h40v20h-10v8h-20v-8h-10z" fill={PANEL} stroke={YELLOW} strokeWidth="1.2" />
      {[...Array(6)].map((_, i) => (
        <path key={i} d={`M${138 + i * 6} 268v9`} stroke={YELLOW} strokeWidth="1.4" />
      ))}
      {/* HDMI */}
      <path d="M218 246h86v24l-14 16h-58l-14-16z" fill="#0e0d0a" stroke={LINE} />
      {[...Array(9)].map((_, i) => (
        <rect key={i} x={226 + i * 8} y="254" width="4" height="12" rx="1" fill={YELLOW} opacity="0.8" />
      ))}
      {/* audio jacks */}
      {[334, 378].map((x, index) => (
        <g key={x}>
          <circle cx={x} cy="258" r="17" fill="#0e0d0a" stroke={LINE} />
          <circle cx={x} cy="258" r="8" fill={index === 0 ? COBALT : VERMILION} opacity="0.85" />
        </g>
      ))}
      <path d="M122 320h272" stroke={LINE} strokeDasharray="3 5" />
      <g fontFamily="var(--font-manrope), sans-serif" fontSize="8" fontWeight="600" letterSpacing="0.4" fill={MUTED}>
        <text x="150" y="222" textAnchor="middle">
          USB-C
        </text>
        <text x="253" y="230" textAnchor="middle">
          USB-A
        </text>
        <text x="329" y="230" textAnchor="middle">
          USB-A
        </text>
        <text x="152" y="314" textAnchor="middle">
          RJ45
        </text>
        <text x="261" y="300" textAnchor="middle">
          HDMI
        </text>
        <text x="356" y="290" textAnchor="middle">
          Audio
        </text>
      </g>
      <Label x={260} y={446}>
        Rear I/O · controllers · PHYs · DMA
      </Label>
    </>
  );
}

function PowerArt() {
  const coils = [0, 1, 2, 3, 4];
  return (
    <>
      <defs>
        <linearGradient id="pwrCoil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7d766" />
          <stop offset="55%" stopColor="#e5a53a" />
          <stop offset="100%" stopColor="#b85a2a" />
        </linearGradient>
        <linearGradient id="pwrRail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={VERMILION} />
          <stop offset="100%" stopColor={YELLOW} />
        </linearGradient>
      </defs>
      <text
        x="102"
        y="128"
        fontFamily="var(--font-manrope), sans-serif"
        fontSize="10"
        fontWeight="700"
        fill={CREAM}
      >
        12 V in
      </text>
      <path d="M102 142 H420" stroke="url(#pwrRail)" strokeWidth="2.2" />
      <path d="M102 142 l11 -5 v10 z" fill={VERMILION} />
      {coils.map((i) => {
        const x = 104 + i * 64;
        return (
          <g key={i}>
            <rect x={x} y="180" width="46" height="58" rx="7" fill={PANEL} stroke={LINE} strokeWidth="1.2" />
            <path
              d={`M${x + 8} 228 V192 a15 15 0 0 1 30 0 V228`}
              fill="none"
              stroke="url(#pwrCoil)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx={x + 23} cy="192" r="3.5" fill={YELLOW} />
            <path d={`M${x + 23} 238 v14`} stroke={LINE} strokeWidth="1.4" />
          </g>
        );
      })}
      {coils.map((i) => {
        const x = 110 + i * 64;
        return (
          <g key={`cap-${i}`}>
            <circle cx={x + 16} cy="294" r="17" fill={INK} stroke={LINE} strokeWidth="1.2" />
            <circle cx={x + 16} cy="294" r="10" fill={PANEL_LIGHT} stroke={COBALT} strokeWidth="1.2" />
            <path d={`M${x + 16} 281 v6 M${x - 1} 294 h6`} stroke={MUTED} strokeWidth="1" />
          </g>
        );
      })}
      <path d="M104 344 H420" stroke="url(#pwrRail)" strokeWidth="2.2" />
      {["CPU rail", "Memory rail", "Fabric rail", "I/O rail"].map((label, index) => (
        <g key={label}>
          <path
            d={`M${150 + index * 84} 344 V372`}
            stroke={index < 2 ? YELLOW : COBALT}
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <circle cx={150 + index * 84} cy="378" r="5" fill={INK} stroke={index < 2 ? YELLOW : COBALT} strokeWidth="1.4" />
          <text
            x={150 + index * 84}
            y="400"
            textAnchor="middle"
            fontFamily="var(--font-manrope), sans-serif"
            fontSize="8.5"
            fontWeight="600"
            fill={MUTED}
          >
            {label}
          </text>
        </g>
      ))}
      <Label x={260} y={466}>
        Multi-phase VRM · regulated rails · steady
      </Label>
    </>
  );
}

const FIGURES: Record<HardwareId, () => React.JSX.Element> = {
  cpu: CpuArt,
  memory: MemoryArt,
  storage: StorageArt,
  fabric: FabricArt,
  io: IoArt,
  power: PowerArt,
};

export function AtlasArt({ id }: { id: HardwareId }) {
  const plate = ATLAS_BY_ID[id];
  const Figure = FIGURES[id];
  return (
    <svg
      className={`atlas-svg atlas-svg-${id}`}
      viewBox="0 0 520 520"
      role="img"
      aria-label={`Drawing for plate ${plate.plateNo}, ${plate.shortLabel}`}
    >
      <rect x="0" y="0" width="520" height="520" fill={INK} />
      <Figure />
    </svg>
  );
}
