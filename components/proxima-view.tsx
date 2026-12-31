"use client";

import { ArrowLeft, ArrowUpRight, Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readProximaProgress, writeProximaProgress } from "@/lib/progress";

const FACTS = [
  { label: "Distance", value: "4.2465 light-years" },
  { label: "Class", value: "Red dwarf · M5.5Ve" },
  { label: "Neighbourhood", value: "Nearest star to Alpha Centauri" },
  { label: "Brightness", value: "Far below naked-eye visibility" },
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
      <div className="proxima-inner">
        <p className="eyebrow">
          <span className="eyebrow-index">Epilogue</span> A hidden page
        </p>
        <h1 id="proxima-title">
          You looked <em>up.</em>
        </h1>
        <p className="proxima-lede">
          Proxima Centauri is the nearest star to Alpha Centauri: small, faint and easy to miss. It
          isn&apos;t in the menu — you found it anyway. I&apos;m glad you did.
        </p>
        {visitedBefore && (
          <p className="proxima-return">
            Welcome back. Good to have you here again.
          </p>
        )}

        <div className="proxima-grid">
          <figure className="proxima-chart">
            <div className={pinged ? "proxima-chart-frame is-pinged" : "proxima-chart-frame"}>
              <svg
                viewBox="0 0 560 420"
                role="img"
                aria-label="Illustrative star chart showing Alpha Centauri A and B, and Proxima Centauri on a wide orbit"
              >
                <rect x="0" y="0" width="560" height="420" fill="#141310" />
                <g fill="rgba(244,239,226,0.42)">
                  <circle cx="64" cy="62" r="1.4" />
                  <circle cx="492" cy="52" r="1.2" />
                  <circle cx="522" cy="328" r="1.5" />
                  <circle cx="42" cy="340" r="1.2" />
                  <circle cx="360" cy="384" r="1.1" />
                  <circle cx="164" cy="38" r="1.3" />
                  <circle cx="304" cy="74" r="1" />
                  <circle cx="126" cy="286" r="1.2" />
                  <circle cx="508" cy="196" r="1" />
                </g>
                <g fill="none" stroke="rgba(244,239,226,0.16)" strokeWidth="1">
                  <ellipse
                    cx="250"
                    cy="220"
                    rx="232"
                    ry="118"
                    stroke="rgba(244,239,226,0.28)"
                    strokeDasharray="3 7"
                    transform="rotate(-14 250 220)"
                  />
                </g>

                <circle cx="250" cy="220" r="26" fill="none" stroke="rgba(244,239,226,0.2)" strokeWidth="1" />
                <circle cx="238" cy="214" r="6" fill="#f4efe2" />
                <circle cx="264" cy="228" r="4.2" fill="#f2c94c" />
                <g
                  fontFamily="var(--font-manrope), sans-serif"
                  fill="rgba(244,239,226,0.78)"
                  fontSize="10"
                  fontWeight="600"
                >
                  <text x="282" y="210">
                    Alpha Centauri A · B
                  </text>
                  <text x="282" y="225" fontSize="9" fill="rgba(244,239,226,0.48)" fontWeight="500">
                    4.37 light-years from here
                  </text>
                </g>

                <path
                  d="M268 230 C 330 250, 388 220, 438 154"
                  fill="none"
                  stroke="rgba(224,96,63,0.65)"
                  strokeWidth="1.2"
                  strokeDasharray="2 6"
                />
                {pinged && (
                  <circle
                    className="proxima-ping-ring"
                    cx="438"
                    cy="154"
                    r="14"
                    fill="none"
                    stroke="#e0603f"
                    strokeWidth="1.4"
                  />
                )}
                <circle cx="438" cy="154" r="6" fill="#e0603f" />
                <circle cx="438" cy="154" r="2.2" fill="#f4efe2" />
                <g fontFamily="var(--font-manrope), sans-serif" fontSize="10" fontWeight="600" fill="#f0a48d">
                  <text x="438" y="184" textAnchor="middle">
                    Proxima Centauri
                  </text>
                  <text
                    x="438"
                    y="199"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="500"
                    fill="rgba(240,164,141,0.7)"
                  >
                    4.2465 light-years · red dwarf
                  </text>
                </g>
                <text
                  x="28"
                  y="396"
                  fontFamily="var(--font-manrope), sans-serif"
                  fontSize="8.5"
                  fontWeight="500"
                  letterSpacing="0.3"
                  fill="rgba(244,239,226,0.42)"
                >
                  Illustrative chart · not to scale · separation exaggerated
                </text>
              </svg>
            </div>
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
              <p className="mono-label">A note from Daniel</p>
              <blockquote>
                &ldquo;There&apos;s always a quieter star just past the ones everyone knows about.
                I&apos;m glad you&apos;re the kind of person who looks for it. Merry Christmas,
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
                {pinged ? "A pretend ping drifts outward…" : "Send a pretend ping"}
              </button>
              <span className="proxima-ping-note" role="status" aria-live="polite">
                {pinged
                  ? "Imaginary photons only. Nothing leaves this page — they would travel 4.25 years to a star that never knew they were sent."
                  : "A small wish sent toward the nearest star. No network, nothing leaves this page."}
              </span>
            </div>
          </div>
        </div>

        <nav className="proxima-return-links" aria-label="Return to the rest of the site">
          <Link className="btn btn-ghost" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to the front page
          </Link>
          <Link className="proxima-text-link" href="/signal">
            Open the Signal Room <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <Link className="proxima-text-link" href="/logbook">
            Read the Logbook <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </div>
  );
}
