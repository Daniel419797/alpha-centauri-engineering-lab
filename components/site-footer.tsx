import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AmbientSound } from "./ambient-sound";

const GITHUB_URL = "https://github.com/agadiajeffrey12";

const EXPLORE_LINKS = [
  { href: "/#machine", label: "The Machine" },
  { href: "/signal", label: "Signal Room" },
  { href: "/atlas", label: "Specimen Atlas" },
  { href: "/#console", label: "Console" },
  { href: "/#note", label: "The Note" },
];

const FURTHER_LINKS = [
  { href: "/overlord", label: "The Calibration" },
  { href: "/logbook", label: "The Logbook" },
];

function FooterStarMap() {
  return (
    <div className="footer-map">
      <svg viewBox="0 0 320 150" role="presentation" aria-hidden="true">
        <g fill="none" stroke="rgba(244,239,226,0.28)" strokeWidth="1">
          <path d="M58 118 C 100 86, 150 76, 200 52" strokeDasharray="3 6" />
          <path d="M24 34h34M24 34v22M296 116h-34M296 116v-22" stroke="rgba(244,239,226,0.22)" />
        </g>
        <g fill="#f4efe2">
          <circle cx="200" cy="52" r="2.6" />
          <circle cx="212" cy="46" r="2" opacity="0.75" />
          <circle cx="78" cy="30" r="1.2" opacity="0.5" />
          <circle cx="278" cy="94" r="1.2" opacity="0.45" />
          <circle cx="150" cy="124" r="1" opacity="0.4" />
          <circle cx="38" cy="92" r="1" opacity="0.4" />
        </g>
        <text
          x="224"
          y="56"
          fill="rgba(244,239,226,0.72)"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="10"
          fontWeight="600"
        >
          α Centauri
        </text>
        <text
          x="224"
          y="70"
          fill="rgba(244,239,226,0.48)"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="8.5"
        >
          A · B · 4.37 light-years
        </text>
      </svg>
      <Link
        className="proxima-star"
        href="/proxima"
        aria-label="Proxima · a nearer star (hidden page)"
        title="Proxima"
      >
        <span className="proxima-star-dot" aria-hidden="true" />
        <span className="proxima-star-label">Proxima</span>
      </Link>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <Link className="wordmark" href="/" aria-label="Alpha Centauri · home">
            <span className="wordmark-alpha" aria-hidden="true">
              α
            </span>
            <span className="wordmark-text">
              Alpha Centauri
              <small>Engineering Division</small>
            </span>
          </Link>
          <p className="footer-note">
            Made by Daniel <span aria-hidden="true">·</span> Christmas 2026
          </p>
          <Link className="footer-top" href="/#top">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className="footer-grid">
          <nav className="footer-col" aria-label="Pages">
            <p className="mono-label">Pages</p>
            <ul>
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="More">
            <p className="mono-label">More</p>
            <ul>
              {FURTHER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                  GitHub <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>

          <div className="footer-col footer-col-map">
            <p className="mono-label">Star map</p>
            <FooterStarMap />
            <p className="footer-col-note">
              Alpha Centauri has a third neighbour most maps leave out. Look closely.
            </p>
          </div>

          <div className="footer-col footer-col-ambient">
            <p className="mono-label">Ambient sound</p>
            <AmbientSound />
            <p className="footer-col-note">
              Off by default. A little fan hum and the odd relay click, made with the Web Audio
              API in your browser.
            </p>
          </div>
        </div>

        <div className="footer-base">
          <p className="footer-fine">
            A personal gift, not a product. The 3D machine is a conceptual model and everything it
            does, from workload to signal to calibration, is an illustrative simulation; no hardware is
            measured or monitored, and nothing leaves your browser.
          </p>
          <p className="footer-serial">
            α-Centauri · AC-2026-1225
            <span>Christmas 2026</span>
            <span>One of one</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
