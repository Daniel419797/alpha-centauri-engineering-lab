import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ATLAS_BY_ID } from "@/lib/atlas-data";
import { ChapterNext } from "./chapter-next";
import { HARDWARE } from "./hardware-data";

function StarChart() {
  return (
    <svg className="interlude-sky-svg" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="interludeCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffc27d" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#ffc27d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="interludeLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e59b5e" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#c9e36b" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <circle cx="1080" cy="300" r="360" fill="url(#interludeCore)" />
      <g fill="none" stroke="rgba(229,155,94,0.3)" strokeWidth="1">
        <ellipse cx="1080" cy="300" rx="430" ry="170" transform="rotate(-17 1080 300)" />
        <circle cx="1080" cy="300" r="330" strokeDasharray="2 8" stroke="rgba(241,236,225,0.22)" />
        <ellipse cx="1080" cy="300" rx="500" ry="252" transform="rotate(21 1080 300)" stroke="rgba(241,236,225,0.1)" />
      </g>
      <path d="M520 560 C 700 430, 880 380, 1080 300 C 1180 250, 1260 180, 1370 96" fill="none" stroke="url(#interludeLine)" strokeWidth="1.4" strokeDasharray="1 9" strokeLinecap="round" />
      <g fill="#ffe3bd">
        <circle cx="520" cy="560" r="2.6" />
        <circle cx="760" cy="470" r="1.8" opacity="0.7" />
        <circle cx="1080" cy="300" r="3.2" fill="#ffc27d" />
        <circle cx="1370" cy="96" r="2.4" fill="#c9e36b" />
        <circle cx="200" cy="170" r="1.4" opacity="0.6" />
        <circle cx="340" cy="90" r="2" opacity="0.7" />
        <circle cx="640" cy="140" r="1.6" opacity="0.55" />
        <circle cx="920" cy="80" r="1.3" opacity="0.6" />
        <circle cx="1280" cy="560" r="1.7" opacity="0.6" />
        <circle cx="160" cy="420" r="1.2" opacity="0.5" />
        <circle cx="1310" cy="380" r="1.2" opacity="0.55" />
        <circle cx="430" cy="300" r="1.5" opacity="0.4" />
      </g>
      <g stroke="rgba(241,236,225,0.16)" strokeWidth="1">
        <path d="M1080 30v46M1080 524v46M830 300h44M1286 300h44" />
      </g>
      <g fontFamily="var(--font-mono), monospace" fontSize="9" letterSpacing="2" fill="rgba(241,236,225,0.4)">
        <text x="1136" y="288">α CENTAURI</text>
        <text x="1136" y="304" fontSize="8" fill="rgba(241,236,225,0.26)">AC-01 · SIGNAL ORIGIN</text>
        <text x="1232" y="92" textAnchor="end">REPLY</text>
      </g>
    </svg>
  );
}

/**
 * Midnight star-chart interlude between the machine and the console:
 * a quiet breath, an oversized pull quote, and a strip of blueprint plates.
 */
export function SignalInterstitial() {
  return (
    <section
      className="signal-interlude"
      id="signal-room"
      data-chapter="signal"
      aria-labelledby="signal-interlude-title"
    >
      <div className="signal-interlude-sky" aria-hidden="true">
        <StarChart />
      </div>
      <div className="signal-interlude-inner">
        <div className="interlude-top">
          <p className="eyebrow">
            <span className="eyebrow-index">✦</span> AFTER HOURS · INTERLUDE 03
          </p>
          <p className="interlude-time">00:14 · MIDNIGHT OBSERVATORY</p>
        </div>

        <blockquote className="interlude-quote">
          <h2 id="signal-interlude-title" className="interlude-quote-text">
            Every answer begins as a <em>single signal.</em>
          </h2>
        </blockquote>

        <div className="interlude-body">
          <p className="interlude-lede">
            Five small chapters follow one simulated keypress — from the edge of the board,
            through memory and storage, to the moment the machine replies. No telemetry.
            Just a thought, end to end.
          </p>
          <div className="interlude-actions">
            <Link className="btn btn-primary" href="/signal">
              Enter the Signal Room
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <span className="interlude-meta">
              Plate 02 · 5 chapters · 22 simulated seconds
            </span>
          </div>
        </div>

        <div className="blueprint-strip-wrap">
          <p className="mono-label blueprint-strip-label">THE PLATE STRIP · SPECIMEN ATLAS</p>
          <div className="blueprint-strip">
            {HARDWARE.map((part) => {
              const plate = ATLAS_BY_ID[part.id];
              return (
                <Link key={part.id} href={`/atlas/${part.id}`} className="blueprint-chip">
                  <span className="blueprint-chip-grid" aria-hidden="true" />
                  <span className="blueprint-chip-top">
                    <span className="blueprint-chip-no">{plate.plateNo}</span>
                    <span className="blueprint-chip-short">{part.short}</span>
                  </span>
                  <span className="blueprint-chip-name">{part.name}</span>
                  <span className="blueprint-chip-foot" aria-hidden="true">
                    PLATE {plate.plateNo} / 06
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <p className="interlude-fine">
          Simulated passage · copper → signal-lime · nothing here measures hardware
        </p>

        <ChapterNext
          index="04"
          title="Ask the machine"
          href="#console"
          blurb="A local console, a typed command, and a few good answers."
        />
      </div>
    </section>
  );
}
