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
        <defs>
          <radialGradient id="mapAlphaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc27d" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffc27d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mapProximaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9a6c" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ff9a6c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill="none" stroke="rgba(241,236,225,0.16)" strokeWidth="1">
          <circle cx="132" cy="76" r="58" strokeDasharray="1 6" />
          <ellipse cx="132" cy="76" rx="112" ry="42" transform="rotate(-16 132 76)" stroke="rgba(229,155,94,0.32)" />
          <ellipse cx="132" cy="76" rx="96" ry="64" transform="rotate(24 132 76)" stroke="rgba(241,236,225,0.1)" />
        </g>
        <g fill="#f1ece1" opacity="0.55">
          <circle cx="42" cy="30" r="1.1" />
          <circle cx="274" cy="26" r="1" />
          <circle cx="292" cy="108" r="1.2" />
          <circle cx="36" cy="122" r="1" />
          <circle cx="206" cy="132" r="1" />
          <circle cx="226" cy="46" r="1.4" fill="#c9e36b" />
          <circle cx="78" cy="96" r="1.2" />
          <circle cx="166" cy="22" r="1" />
        </g>
        <circle cx="132" cy="76" r="22" fill="url(#mapAlphaGlow)" />
        <circle cx="132" cy="76" r="3" fill="#ffc27d" />
        <text x="142" y="72" fill="rgba(241,236,225,0.6)" fontFamily="var(--font-mono), monospace" fontSize="7" letterSpacing="1.6">
          α CENTAURI
        </text>
        <text x="142" y="84" fill="rgba(241,236,225,0.34)" fontFamily="var(--font-mono), monospace" fontSize="6" letterSpacing="1.2">
          A · B · 4.37 LY
        </text>
        <circle cx="257" cy="44" r="12" fill="url(#mapProximaGlow)" />
      </svg>
      <Link
        className="proxima-star"
        href="/proxima"
        aria-label="Proxima — a nearer star (hidden page)"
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
          <Link className="wordmark" href="/" aria-label="Alpha Centauri — home">
            <span className="wordmark-alpha" aria-hidden="true">
              α
            </span>
            <span className="wordmark-text">
              ALPHA CENTAURI
              <small>ENGINEERING DIVISION</small>
            </span>
          </Link>
          <p className="footer-note">
            Made by Daniel <span aria-hidden="true">·</span> Christmas 2026{" "}
            <span aria-hidden="true">·</span> with care and a little copper
          </p>
          <Link className="footer-top" href="/#top">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className="footer-grid">
          <nav className="footer-col" aria-label="Observatory pages">
            <p className="mono-label">Explore</p>
            <ul>
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Further in">
            <p className="mono-label">Further in</p>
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
            <p className="mono-label">Star map · AC-2026-1225</p>
            <FooterStarMap />
            <p className="footer-col-note">A small star chart for the neighborhood. Look closely.</p>
          </div>

          <div className="footer-col footer-col-ambient">
            <p className="mono-label">Atmosphere</p>
            <AmbientSound />
            <p className="footer-col-note">
              Off by default. A little fan hum and relay clicks, synthesized in your browser.
            </p>
          </div>
        </div>

        <div className="footer-base">
          <p className="footer-fine">
            A personal gift, not a product. The 3D machine is a conceptual model and all activity
            shown on this site — workload, signal and calibration — is an illustrative simulation;
            no hardware is measured or monitored, and nothing leaves your browser.
          </p>
          <p className="footer-serial">
            α-CENTAURI · AC-2026-1225
            <span>CHRISTMAS 2026</span>
            <span>ONE OF ONE</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
