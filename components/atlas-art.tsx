import type { HardwareId } from "@/components/hardware-data";
import { ATLAS_BY_ID } from "@/lib/atlas-data";

function GridFrame() {
  return (
    <g className="atlas-art-grid" aria-hidden="true">
      <defs>
        <pattern id="atlasGrid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="rgba(241,236,225,0.055)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="520" height="520" fill="url(#atlasGrid)" />
      <g fill="none" stroke="rgba(241,236,225,0.2)" strokeWidth="1">
        <path d="M28 28h34M28 28v34M492 28h-34M492 28v34M28 492h34M28 492v-34M492 492h-34M492 492v-34" />
        <circle cx="260" cy="260" r="204" strokeDasharray="1 10" stroke="rgba(241,236,225,0.16)" />
      </g>
    </g>
  );
}

function CpuArt() {
  return (
    <>
      <defs>
        <linearGradient id="cpuSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0f2f3" />
          <stop offset="42%" stopColor="#b4babf" />
          <stop offset="72%" stopColor="#dfe3e6" />
          <stop offset="100%" stopColor="#8f969b" />
        </linearGradient>
        <linearGradient id="cpuPkg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c4a36" />
          <stop offset="100%" stopColor="#0d2b1f" />
        </linearGradient>
        <radialGradient id="cpuGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffc27d" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffc27d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="260" r="210" fill="url(#cpuGlow)" />
      <g fill="none" stroke="rgba(229,155,94,0.55)" strokeWidth="1.2" className="atlas-trace">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${118 + i * 10} 104 H${90 + i * 12} V${210 + i * 14}`} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`r${i}`} d={`M${402 - i * 10} 416 H${430 - i * 12} V${310 - i * 14}`} />
        ))}
      </g>
      <rect x="126" y="126" width="268" height="268" rx="22" fill="#0f1413" stroke="rgba(241,236,225,0.22)" strokeWidth="1.4" />
      {[...Array(9)].map((_, i) => (
        <g key={i}>
          {[...Array(9)].map((__, j) => {
            if (i > 0 && i < 8 && j > 0 && j < 8) return null;
            return (
              <circle
                key={j}
                cx={150 + j * 27.5}
                cy={150 + i * 27.5}
                r="4.2"
                fill="#c9a56b"
                opacity="0.8"
              />
            );
          })}
        </g>
      ))}
      <rect x="176" y="176" width="168" height="168" rx="12" fill="url(#cpuPkg)" stroke="rgba(241,236,225,0.28)" strokeWidth="1.2" />
      <rect x="196" y="196" width="128" height="128" rx="14" fill="url(#cpuSteel)" stroke="rgba(0,0,0,0.4)" strokeWidth="1.4" />
      <path d="M212 252h96M212 270h96M238 224v72M282 224v72" stroke="rgba(20,24,22,0.4)" strokeWidth="1" fill="none" />
      <circle cx="260" cy="260" r="22" fill="none" stroke="rgba(20,24,22,0.5)" strokeWidth="1.2" />
      <text x="260" y="267" textAnchor="middle" fontFamily="var(--font-display), Georgia, serif" fontStyle="italic" fontSize="26" fill="#1e2422">
        α
      </text>
      <rect x="184" y="166" width="20" height="20" rx="3" fill="url(#cpuSteel)" />
      <text x="260" y="444" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        AC-01 · LGA-STYLE SOCKET · IHS
      </text>
    </>
  );
}

function MemoryArt() {
  return (
    <>
      <defs>
        <linearGradient id="ramStick" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1f2a26" />
          <stop offset="100%" stopColor="#0f1614" />
        </linearGradient>
        <linearGradient id="ramCopper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0b272" />
          <stop offset="100%" stopColor="#b4632c" />
        </linearGradient>
      </defs>
      {[0, 1].map((index) => {
        const x = index === 0 ? 168 : 292;
        return (
          <g key={index} transform={`rotate(${index === 0 ? -3 : 3} ${x + 30} 260)`}>
            <rect x={x} y="68" width="60" height="384" rx="10" fill="url(#ramStick)" stroke="rgba(241,236,225,0.24)" strokeWidth="1.3" />
            <rect x={x + 8} y="88" width="44" height="36" rx="6" fill="url(#ramCopper)" />
            {[...Array(8)].map((_, chip) => (
              <g key={chip}>
                <rect x={x + 7} y={140 + chip * 37} width="46" height="28" rx="4" fill="#18201e" stroke="rgba(241,236,225,0.16)" />
                <path d={`M${x + 12} ${154 + chip * 37}h36`} stroke="rgba(201,227,107,0.35)" strokeWidth="1" />
                <circle cx={x + 14} cy={146 + chip * 37} r="1.6" fill="rgba(241,236,225,0.35)" />
              </g>
            ))}
            {[...Array(14)].map((_, pin) => (
              <rect key={pin} x={x + 5 + pin * 3.7} y="444" width="2" height="16" fill="#d8a560" opacity="0.85" />
            ))}
            <path d={`M${x - 4} 300 h-26 M${x + 64} 300 h26`} stroke="rgba(229,155,94,0.5)" strokeWidth="1" strokeDasharray="3 4" />
          </g>
        );
      })}
      <g fill="none" stroke="rgba(229,155,94,0.55)" strokeWidth="1.2">
        <path d="M254 252 H212" strokeDasharray="3 5" />
        <path d="M306 252 H348" strokeDasharray="3 5" />
      </g>
      <circle cx="260" cy="252" r="12" fill="none" stroke="rgba(201,227,107,0.6)" />
      <circle cx="260" cy="252" r="4" fill="#c9e36b" />
      <text x="260" y="492" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        AC-DDR5 · DUAL CHANNEL · 2 OF 4 SLOTS
      </text>
    </>
  );
}

function StorageArt() {
  return (
    <>
      <defs>
        <linearGradient id="ssdBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2320" />
          <stop offset="100%" stopColor="#0c1110" />
        </linearGradient>
        <linearGradient id="ssdGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f3c784" />
          <stop offset="100%" stopColor="#c8965a" />
        </linearGradient>
      </defs>
      <circle cx="260" cy="260" r="205" fill="none" stroke="rgba(241,236,225,0.12)" strokeDasharray="2 9" />
      <g transform="rotate(-16 260 260)">
        <rect x="80" y="196" width="372" height="128" rx="14" fill="url(#ssdBody)" stroke="rgba(241,236,225,0.26)" strokeWidth="1.4" />
        <g fill="url(#ssdGold)">
          {[...Array(11)].map((_, i) => (
            <rect key={i} x={88 + i * 8.5} y="208" width="5" height="104" rx="1.5" />
          ))}
        </g>
        <rect x="179" y="208" width="10" height="104" fill="#0a0d0c" />
        <rect x="206" y="216" width="74" height="88" rx="6" fill="#202b27" stroke="rgba(241,236,225,0.24)" />
        <rect x="298" y="216" width="62" height="42" rx="5" fill="#18201e" stroke="rgba(241,236,225,0.18)" />
        <rect x="298" y="266" width="62" height="38" rx="5" fill="#18201e" stroke="rgba(241,236,225,0.18)" />
        <rect x="376" y="216" width="52" height="88" rx="5" fill="#18201e" stroke="rgba(241,236,225,0.18)" />
        <path d="M216 260h54M243 232v56" stroke="rgba(201,227,107,0.5)" strokeWidth="1.1" fill="none" />
        <text x="243" y="148" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="8" letterSpacing="2" fill="rgba(241,236,225,0.5)">
          M.2 2280 · PCIe ×4
        </text>
        <path d="M280 206 L308 174 L336 174 M329 216 L352 199 L386 199" fill="none" stroke="rgba(229,155,94,0.55)" strokeWidth="1" />
        <circle cx="344" cy="174" r="12" fill="rgba(255,194,125,0.12)" stroke="rgba(255,194,125,0.5)" />
        <text x="344" y="178" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="8" fill="#ffc27d">
          H
        </text>
      </g>
      <text x="260" y="482" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        NVMe CONTROLLER · NAND FLASH · COMMITTED
      </text>
    </>
  );
}

function FabricArt() {
  const lanes = [
    "M330 236 H424",
    "M330 260 H446",
    "M330 284 H424",
    "M190 236 H96",
    "M190 260 H74",
    "M190 284 H96",
    "M236 330 V424",
    "M260 330 V448",
    "M284 330 V424",
  ];
  return (
    <>
      <defs>
        <linearGradient id="fabBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a322f" />
          <stop offset="55%" stopColor="#121716" />
          <stop offset="100%" stopColor="#0b0f0e" />
        </linearGradient>
        <radialGradient id="fabGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9e36b" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#c9e36b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="260" r="190" fill="url(#fabGlow)" />
      {lanes.map((d, index) => (
        <g key={d}>
          <path d={d} fill="none" stroke="rgba(229,155,94,0.55)" strokeWidth="1.4" />
          <path d={d} fill="none" stroke="#c9e36b" strokeWidth="1.4" strokeDasharray="5 26" className="atlas-pulse" style={{ animationDelay: `${index * 0.28}s` }} />
        </g>
      ))}
      {[236, 260, 284].map((y) => (
        <g key={y}>
          <circle cx="424" cy={y} r="5" fill="#141a18" stroke="#e59b5e" strokeWidth="1.3" />
          <circle cx="96" cy={y} r="5" fill="#141a18" stroke="#e59b5e" strokeWidth="1.3" />
        </g>
      ))}
      {[236, 260, 284].map((x) => (
        <circle key={x} cx={x} cy="424" r="5" fill="#141a18" stroke="#e59b5e" strokeWidth="1.3" />
      ))}
      <rect x="176" y="176" width="168" height="168" rx="16" fill="url(#fabBody)" stroke="rgba(241,236,225,0.28)" strokeWidth="1.4" />
      <path d="M196 196h128M196 216h128M196 236h128M196 256h128M196 276h128M196 296h128M196 316h128" stroke="rgba(241,236,225,0.2)" strokeWidth="1.1" />
      <path d="M196 196v120M226 196v120M256 196v120M286 196v120M316 196v120M326 196v120" stroke="rgba(241,236,225,0.14)" strokeWidth="1" />
      <circle cx="260" cy="260" r="30" fill="none" stroke="rgba(201,227,107,0.5)" strokeWidth="1.2" />
      <text x="260" y="266" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="10" letterSpacing="1.6" fill="#c9e36b">
        HUB
      </text>
      <text x="260" y="468" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        CHIPSET FABRIC · PCIe · USB · STORAGE LINKS
      </text>
    </>
  );
}

function IoArt() {
  return (
    <>
      <defs>
        <linearGradient id="ioPlate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cfd4d7" />
          <stop offset="45%" stopColor="#8f969b" />
          <stop offset="100%" stopColor="#5f666b" />
        </linearGradient>
      </defs>
      <circle cx="260" cy="260" r="202" fill="none" stroke="rgba(241,236,225,0.12)" strokeDasharray="2 9" />
      <rect x="86" y="150" width="348" height="220" rx="20" fill="url(#ioPlate)" stroke="rgba(0,0,0,0.4)" strokeWidth="1.4" />
      <rect x="100" y="164" width="320" height="192" rx="12" fill="#111615" stroke="rgba(255,255,255,0.08)" />
      {/* USB-C */}
      <rect x="122" y="182" width="66" height="26" rx="13" fill="#0a0d0c" stroke="#e59b5e" strokeWidth="1.5" />
      <rect x="138" y="191" width="34" height="8" rx="4" fill="rgba(241,236,225,0.35)" />
      {/* USB-A x2 */}
      {[228, 302].map((x) => (
        <g key={x}>
          <rect x={x} y="182" width="54" height="28" rx="3" fill="#0a0d0c" stroke="rgba(241,236,225,0.28)" />
          <rect x={x + 9} y="189" width="36" height="14" rx="1.5" fill="#2b5b8c" opacity="0.75" />
          <path d={`M${x + 9} 194h36`} stroke="rgba(241,236,225,0.4)" strokeWidth="1" />
        </g>
      ))}
      {/* RJ45 */}
      <rect x="122" y="236" width="72" height="64" rx="5" fill="#0a0d0c" stroke="rgba(241,236,225,0.28)" />
      <path d="M138 252h40v20h-10v8h-20v-8h-10z" fill="#1a2320" stroke="rgba(201,227,107,0.55)" strokeWidth="1.2" />
      {[...Array(6)].map((_, i) => (
        <path key={i} d={`M${144 + i * 6} 270v9`} stroke="rgba(229,155,94,0.8)" strokeWidth="1.4" />
      ))}
      {/* HDMI */}
      <path d="M222 246h86v24l-14 16h-58l-14-16z" fill="#0a0d0c" stroke="rgba(241,236,225,0.28)" />
      {[...Array(9)].map((_, i) => (
        <rect key={i} x={230 + i * 8} y="254" width="4" height="12" rx="1" fill="#c9a56b" opacity="0.8" />
      ))}
      {/* audio jacks */}
      {[334, 378].map((x, index) => (
        <g key={x}>
          <circle cx={x} cy="258" r="17" fill="#0a0d0c" stroke="rgba(241,236,225,0.28)" />
          <circle cx={x} cy="258" r="8" fill={index === 0 ? "#c9e36b" : "#e59b5e"} opacity="0.75" />
        </g>
      ))}
      {/* controller line */}
      <path d="M128 320h262" stroke="rgba(241,236,225,0.18)" strokeDasharray="3 5" />
      <g fontFamily="var(--font-mono), monospace" fontSize="7" letterSpacing="1.4" fill="rgba(241,236,225,0.55)">
        <text x="155" y="218" textAnchor="middle">USB-C</text>
        <text x="255" y="226" textAnchor="middle">USB-A</text>
        <text x="329" y="226" textAnchor="middle">USB-A</text>
        <text x="158" y="312" textAnchor="middle">RJ45</text>
        <text x="265" y="298" textAnchor="middle">HDMI</text>
        <text x="356" y="288" textAnchor="middle">AUDIO</text>
      </g>
      <text x="260" y="446" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        REAR I/O · CONTROLLERS · PHYs · DMA
      </text>
    </>
  );
}

function PowerArt() {
  const coils = [0, 1, 2, 3, 4];
  return (
    <>
      <defs>
        <linearGradient id="pwrCopper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd09a" />
          <stop offset="55%" stopColor="#c67a44" />
          <stop offset="100%" stopColor="#7e431c" />
        </linearGradient>
        <linearGradient id="pwrRail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e59b5e" />
          <stop offset="100%" stopColor="#c9e36b" />
        </linearGradient>
      </defs>
      <circle cx="260" cy="270" r="200" fill="none" stroke="rgba(241,236,225,0.12)" strokeDasharray="2 9" />
      <text x="102" y="122" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.2" fill="rgba(241,236,225,0.6)">
        12 V IN
      </text>
      <path d="M102 136 H420" stroke="url(#pwrRail)" strokeWidth="2" />
      <path d="M102 136 l10 -5 v10 z" fill="#e59b5e" />
      {coils.map((i) => {
        const x = 104 + i * 64;
        return (
          <g key={i}>
            <rect x={x} y="176" width="46" height="58" rx="8" fill="#151b19" stroke="rgba(241,236,225,0.24)" strokeWidth="1.2" />
            <path
              d={`M${x + 8} 224 V188 a15 15 0 0 1 30 0 V224`}
              fill="none"
              stroke="url(#pwrCopper)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx={x + 23} cy="188" r="4" fill="#ffc27d" opacity="0.8" />
            <path d={`M${x + 23} 234 v14`} stroke="rgba(241,236,225,0.28)" strokeWidth="1.4" />
          </g>
        );
      })}
      {coils.map((i) => {
        const x = 110 + i * 64;
        return (
          <g key={`cap-${i}`}>
            <circle cx={x + 16} cy="292" r="17" fill="#121716" stroke="rgba(241,236,225,0.26)" strokeWidth="1.2" />
            <circle cx={x + 16} cy="292" r="11" fill="#1e2523" stroke="rgba(229,155,94,0.45)" />
            <path d={`M${x + 16} 279 v6 M${x - 1} 292 h6`} stroke="rgba(241,236,225,0.4)" strokeWidth="1" />
          </g>
        );
      })}
      <path d="M104 344 H420" stroke="url(#pwrRail)" strokeWidth="2" />
      {["CPU RAIL", "MEM RAIL", "FABRIC RAIL", "IO RAIL"].map((label, index) => (
        <g key={label}>
          <path
            d={`M${150 + index * 84} 344 V376`}
            stroke={index < 2 ? "#c9e36b" : "#e59b5e"}
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <circle cx={150 + index * 84} cy="382" r="5" fill="#101513" stroke={index < 2 ? "#c9e36b" : "#e59b5e"} strokeWidth="1.4" />
          <text
            x={150 + index * 84}
            y="402"
            textAnchor="middle"
            fontFamily="var(--font-mono), monospace"
            fontSize="7.5"
            letterSpacing="1.2"
            fill="rgba(241,236,225,0.55)"
          >
            {label}
          </text>
        </g>
      ))}
      <text x="260" y="470" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2.4" fill="rgba(241,236,225,0.55)">
        MULTI-PHASE VRM · REGULATED RAILS · STEADY
      </text>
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
      aria-label={`Procedural figure for plate ${plate.plateNo}, ${plate.filmLabel}`}
    >
      <GridFrame />
      <Figure />
    </svg>
  );
}
