"use client";

import { ArrowLeft, ArrowUpRight, Radio, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readProximaProgress, writeProximaProgress } from "@/lib/progress";

const FACTS = [
  { label: "DISTANCE", value: "4.2465 light-years" },
  { label: "CLASS", value: "Red dwarf · M5.5Ve" },
  { label: "NEIGHBOURHOOD", value: "Nearest star to Alpha Centauri" },
  { label: "BRIGHTNESS", value: "Far below naked-eye visibility" },
];

export function ProximaView() {
  const [visitedBefore, setVisitedBefore] = useState(false);
  const [pinged, setPinged] = useState(false);

  useEffect(() => {
    setVisitedBefore(readProximaProgress().visited);
    writeProximaProgress();
  }, []);

  return (
    <div className="proxima">
      <div className="proxima-sky" aria-hidden="true">
        <span className="proxima-star proxima-star-1" />
        <span className="proxima-star proxima-star-2" />
        <span className="proxima-star proxima-star-3" />
        <span className="proxima-star proxima-star-4" />
        <span className="proxima-star proxima-star-5" />
        <span className="proxima-star proxima-star-6" />
        <span className="proxima-star proxima-star-7" />
        <span className={`proxima-red-dwarf ${pinged ? "is-pinged" : ""}`} />
      </div>

      <div className="proxima-inner">
        <p className="eyebrow">
          <span className="eyebrow-index">✦</span> HIDDEN PLATE · EPILOGUE · NOT ON THE MAIN MAP
        </p>
        <h1 id="proxima-title">
          You looked <em>up.</em>
        </h1>
        <p className="proxima-lede">
          Proxima Centauri is the nearest star to Alpha Centauri — a faint, small red dwarf,
          easy to miss unless you know where to look. It is not linked from the main
          navigation. You found it anyway.
        </p>
        {visitedBefore && (
          <p className="proxima-return">
            <Sparkles size={13} aria-hidden="true" /> Welcome back. The star remembers you — or at
            least this browser does.
          </p>
        )}

        <div className="proxima-grid">
          <figure className="proxima-chart">
            <svg viewBox="0 0 560 420" role="img" aria-label="Illustrative star chart showing Alpha Centauri A and B, and Proxima Centauri on a wide orbit">
              <defs>
                <radialGradient id="pxAlpha" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffd29b" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#ffd29b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="pxProx" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff8f62" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#ff8f62" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g fill="none" stroke="rgba(241,236,225,0.13)" strokeWidth="1">
                <circle cx="250" cy="220" r="150" strokeDasharray="2 9" />
                <ellipse cx="250" cy="220" rx="236" ry="120" stroke="rgba(229,155,94,0.32)" transform="rotate(-14 250 220)" />
                <path d="M250 30v30M250 380v30M50 220h30M420 220h30" stroke="rgba(241,236,225,0.2)" />
              </g>
              <g fill="rgba(241,236,225,0.55)">
                <circle cx="88" cy="74" r="1.4" />
                <circle cx="470" cy="60" r="1.2" />
                <circle cx="506" cy="316" r="1.6" />
                <circle cx="60" cy="330" r="1.2" />
                <circle cx="380" cy="368" r="1.1" />
                <circle cx="190" cy="42" r="1.3" />
                <circle cx="320" cy="92" r="1" />
                <circle cx="146" cy="286" r="1.2" />
              </g>
              <circle cx="250" cy="220" r="62" fill="url(#pxAlpha)" />
              <circle cx="236" cy="216" r="5" fill="#ffd9a8" />
              <circle cx="264" cy="228" r="3.4" fill="#ffc27d" />
              <g fontFamily="var(--font-mono), monospace" fontSize="8.5" letterSpacing="1.8" fill="rgba(241,236,225,0.62)">
                <text x="278" y="212">α CENTAURI A · B</text>
                <text x="278" y="226" fontSize="7.5" fill="rgba(241,236,225,0.38)">
                  4.37 LY FROM HERE
                </text>
              </g>
              <path d="M264 228 C 330 250, 384 218, 434 152" fill="none" stroke="rgba(255,143,98,0.45)" strokeWidth="1.2" strokeDasharray="2 6" />
              <circle cx="434" cy="152" r="38" fill="url(#pxProx)" className={pinged ? "proxima-ping-ring" : undefined} />
              <circle cx="434" cy="152" r="5.5" fill="#ff8f62" />
              <g fontFamily="var(--font-mono), monospace" fontSize="8.5" letterSpacing="1.8" fill="#ffb08a">
                <text x="446" y="140">PROXIMA CENTAURI</text>
                <text x="446" y="154" fontSize="7.5" fill="rgba(255,176,138,0.62)">
                  4.2465 LY · RED DWARF
                </text>
              </g>
              <text x="28" y="398" fontFamily="var(--font-mono), monospace" fontSize="7" letterSpacing="1.6" fill="rgba(241,236,225,0.34)">
                ILLUSTRATIVE STAR CHART · NOT TO SCALE · SEPARATION EXAGGERATED
              </text>
            </svg>
            <figcaption>
              Proxima is gravitationally bound to Alpha Centauri, tracing a vast, slow orbit that
              takes roughly 550,000 years. From Alpha Centauri it would be a modest orange light in
              the sky.
            </figcaption>
          </figure>

          <div className="proxima-copy">
            <dl className="proxima-facts">
              {FACTS.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="proxima-note">
              <p className="mono-label">EPILOGUE · FROM DANIEL</p>
              <blockquote>
                &ldquo;Every good observatory has one more star than you expect. Merry Christmas,
                Jeffrey — keep looking up.&rdquo;
              </blockquote>
              <span className="proxima-sign">— Daniel</span>
            </div>

            <div className="proxima-actions">
              <button
                type="button"
                className={`btn btn-primary proxima-ping ${pinged ? "is-pinged" : ""}`.trim()}
                onClick={() => setPinged(true)}
                disabled={pinged}
              >
                <Radio size={15} aria-hidden="true" />
                {pinged ? "A simulated ping drifts outward…" : "Send a simulated ping"}
              </button>
              <span className="proxima-ping-note" role="status" aria-live="polite">
                {pinged
                  ? "Imaginary photons only — nothing actually leaves this page. Proxima would not notice for 4.25 years."
                  : "A small imagination exercise; no network, no telemetry."}
              </span>
            </div>
          </div>
        </div>

        <nav className="proxima-return-links" aria-label="Return to the observatory">
          <Link className="btn btn-ghost" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Return to the observatory
          </Link>
          <Link className="proxima-text-link" href="/signal">
            Re-enter the Signal Room <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <Link className="proxima-text-link" href="/logbook">
            Read the Logbook <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </div>
  );
}
