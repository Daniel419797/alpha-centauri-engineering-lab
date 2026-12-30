import { ArrowRight, ArrowUpRight, BookOpen, Cpu, FileText, Radio, Stamp, Star } from "lucide-react";
import Link from "next/link";
import { LOGBOOK_ARTIFACTS, LOGBOOK_ENTRIES, type LogbookEntry } from "@/lib/logbook-data";

const ARTIFACT_ICONS: Record<NonNullable<LogbookEntry["artifact"]>, typeof FileText> = {
  brief: FileText,
  machine: Cpu,
  signal: Radio,
  atlas: BookOpen,
  calibration: Stamp,
  proxima: Star,
};

const ARTIFACT_LINKS: Partial<Record<NonNullable<LogbookEntry["artifact"]>, { href: string; label: string }>> = {
  brief: { href: "/", label: "Back to the observatory" },
  machine: { href: "/#machine", label: "Open the workbench" },
  signal: { href: "/signal", label: "Enter the Signal Room" },
  atlas: { href: "/atlas", label: "Turn the Specimen Atlas" },
  calibration: { href: "/overlord", label: "Begin the Calibration" },
};

function ArtifactGlyph({ artifact }: { artifact: NonNullable<LogbookEntry["artifact"]> }) {
  switch (artifact) {
    case "brief":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="26" y="18" width="168" height="104" rx="8" fill="none" stroke="rgba(241,236,225,0.3)" />
          <path d="M26 26 110 84 194 26" fill="none" stroke="rgba(229,155,94,0.7)" />
          <circle cx="110" cy="84" r="10" fill="rgba(229,155,94,0.75)" />
          <path d="M46 104h60M46 94h38" stroke="rgba(241,236,225,0.25)" />
        </svg>
      );
    case "machine":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="22" y="14" width="176" height="112" rx="8" fill="none" stroke="rgba(241,236,225,0.28)" />
          <rect x="76" y="42" width="44" height="44" rx="4" fill="rgba(229,155,94,0.25)" stroke="#e59b5e" />
          <rect x="136" y="34" width="20" height="68" rx="3" fill="rgba(201,227,107,0.2)" stroke="#c9e36b" />
          <rect x="38" y="34" width="20" height="68" rx="3" fill="rgba(241,236,225,0.12)" stroke="rgba(241,236,225,0.35)" />
          <path d="M98 86v20M58 102h40M146 102h44" stroke="rgba(229,155,94,0.6)" />
          <circle cx="98" cy="64" r="4" fill="#ffc27d" />
        </svg>
      );
    case "signal":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <path d="M14 104 C 56 104, 58 34, 98 34 S 150 94, 206 30" fill="none" stroke="url(#logSigGrad)" strokeWidth="2.2" />
          <defs>
            <linearGradient id="logSigGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e59b5e" />
              <stop offset="100%" stopColor="#c9e36b" />
            </linearGradient>
          </defs>
          <circle cx="14" cy="104" r="4" fill="#e59b5e" />
          <circle cx="98" cy="34" r="4" fill="#ffd29b" />
          <circle cx="206" cy="30" r="4" fill="#c9e36b" />
          <path d="M14 120h192" stroke="rgba(241,236,225,0.16)" strokeDasharray="2 6" />
        </svg>
      );
    case "atlas":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="48" y="12" width="124" height="116" rx="4" fill="none" stroke="rgba(241,236,225,0.34)" />
          <rect x="60" y="24" width="100" height="92" fill="none" stroke="rgba(241,236,225,0.14)" strokeDasharray="2 5" />
          <circle cx="110" cy="70" r="28" fill="none" stroke="rgba(229,155,94,0.65)" />
          <path d="M82 70h56M110 42v56" stroke="rgba(229,155,94,0.35)" />
          <circle cx="110" cy="70" r="7" fill="rgba(229,155,94,0.7)" />
        </svg>
      );
    case "calibration":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <circle cx="110" cy="70" r="40" fill="rgba(229,155,94,0.16)" stroke="#e59b5e" strokeWidth="1.5" />
          <circle cx="110" cy="70" r="30" fill="none" stroke="rgba(255,194,125,0.5)" strokeDasharray="2 5" />
          <text x="110" y="84" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="38" fill="#ffc27d">
            α
          </text>
          <path d="M32 110h44M144 110h44" stroke="rgba(241,236,225,0.25)" />
        </svg>
      );
    case "proxima":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <circle cx="110" cy="70" r="52" fill="none" stroke="rgba(241,236,225,0.14)" strokeDasharray="1 8" />
          <circle cx="78" cy="64" r="3" fill="#ffd9a8" />
          <circle cx="86" cy="70" r="2.2" fill="#ffc27d" />
          <circle cx="148" cy="44" r="4.5" fill="#ff8f62" />
          <circle cx="148" cy="44" r="16" fill="rgba(255,143,98,0.16)" />
          <path d="M86 70 C 106 70, 118 52, 136 46" fill="none" stroke="rgba(255,143,98,0.4)" strokeDasharray="2 4" />
          <circle cx="46" cy="104" r="1.5" fill="rgba(241,236,225,0.5)" />
          <circle cx="182" cy="100" r="1.5" fill="rgba(241,236,225,0.5)" />
        </svg>
      );
  }
}

export function LogbookView() {
  return (
    <div className="logbook">
      <header className="logbook-hero">
        <div className="logbook-hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">✦</span> THE LOGBOOK · MAKING OF THE OBSERVATORY
          </p>
          <h1>
            How a small observatory <em>got built.</em>
          </h1>
          <p className="logbook-lede">
            Six dated entries from the making of this gift — the brief, the machine, the signal,
            the plates, the ritual and the star that isn&apos;t on the map. Written plainly, with
            no invented history and no pretend screenshots.
          </p>
        </div>
        <dl className="logbook-facts" aria-label="Observatory facts">
          {LOGBOOK_ARTIFACTS.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="logbook-entries">
        {LOGBOOK_ENTRIES.map((entry) => {
          const Icon = entry.artifact ? ARTIFACT_ICONS[entry.artifact] : FileText;
          const visit = entry.artifact ? ARTIFACT_LINKS[entry.artifact] : undefined;
          return (
            <article key={entry.id} className="log-entry" id={`entry-${entry.id}`}>
              <div className="log-entry-side">
                <span className="log-entry-no">{entry.no}</span>
                <span className="log-entry-date">{entry.date}</span>
                <span className="log-entry-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
              </div>
              <div className="log-entry-main">
                <p className="log-entry-kicker">{entry.kicker}</p>
                <h2>{entry.title}</h2>
                {entry.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className="log-entry-body">
                    {paragraph}
                  </p>
                ))}
                <div className="log-entry-foot">
                  <ul className="log-tags" aria-label="Tags">
                    {entry.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  {visit && (
                    <Link className="log-visit" href={visit.href}>
                      {visit.label} <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
              {entry.artifact && (
                <div className="log-entry-art" aria-hidden="true">
                  <span className="corner corner-tl" />
                  <span className="corner corner-br" />
                  <ArtifactGlyph artifact={entry.artifact} />
                  <span className="log-entry-art-label">ARTIFACT · {entry.no}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <footer className="logbook-end">
        <p className="eyebrow">
          <span className="eyebrow-index">✦</span> END OF THE LOGBOOK
        </p>
        <h2>
          The best entry is the one <em>not written yet.</em>
        </h2>
        <p>
          This observatory was made as a Christmas gift for Jeffrey Agadia — with care, a little
          copper, and a great deal of curiosity.
        </p>
        <div className="logbook-end-actions">
          <Link className="btn btn-primary" href="/overlord">
            Visit the Calibration <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost" href="/signal">
            Re-enter the Signal Room
          </Link>
        </div>
      </footer>
    </div>
  );
}
