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
  brief: { href: "/", label: "Back to the front page" },
  machine: { href: "/#machine", label: "Open the workbench" },
  signal: { href: "/signal", label: "Open the Signal Room" },
  atlas: { href: "/atlas", label: "Open the Specimen Atlas" },
  calibration: { href: "/overlord", label: "Try the Calibration" },
};

function ArtifactGlyph({ artifact }: { artifact: NonNullable<LogbookEntry["artifact"]> }) {
  switch (artifact) {
    case "brief":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="26" y="18" width="168" height="104" rx="8" fill="none" stroke="rgba(244,239,226,0.3)" />
          <path d="M26 26 110 84 194 26" fill="none" stroke="#f2c94c" strokeWidth="1.6" />
          <circle cx="110" cy="84" r="10" fill="#c93a22" />
          <path d="M46 104h60M46 94h38" stroke="rgba(244,239,226,0.28)" strokeWidth="1.4" />
        </svg>
      );
    case "machine":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="22" y="14" width="176" height="112" rx="8" fill="none" stroke="rgba(244,239,226,0.28)" />
          <rect x="76" y="42" width="44" height="44" rx="4" fill="rgba(92,141,255,0.2)" stroke="#5c8dff" />
          <rect x="136" y="34" width="20" height="68" rx="3" fill="rgba(242,201,76,0.18)" stroke="#f2c94c" />
          <rect x="38" y="34" width="20" height="68" rx="3" fill="rgba(244,239,226,0.1)" stroke="rgba(244,239,226,0.35)" />
          <path d="M98 86v20M58 102h40M146 102h44" stroke="#5c8dff" strokeWidth="1.4" />
          <circle cx="98" cy="64" r="4" fill="#f2c94c" />
        </svg>
      );
    case "signal":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <defs>
            <linearGradient id="logSigGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5c8dff" />
              <stop offset="100%" stopColor="#f2c94c" />
            </linearGradient>
          </defs>
          <path d="M14 104 C 56 104, 58 34, 98 34 S 150 94, 206 30" fill="none" stroke="url(#logSigGrad)" strokeWidth="2.2" />
          <circle cx="14" cy="104" r="4" fill="#5c8dff" />
          <circle cx="98" cy="34" r="4" fill="#f4efe2" />
          <circle cx="206" cy="30" r="4" fill="#f2c94c" />
          <path d="M14 120h192" stroke="rgba(244,239,226,0.16)" strokeDasharray="2 6" />
        </svg>
      );
    case "atlas":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <rect x="48" y="12" width="124" height="116" rx="4" fill="none" stroke="rgba(244,239,226,0.34)" />
          <rect x="60" y="24" width="100" height="92" fill="none" stroke="rgba(244,239,226,0.14)" strokeDasharray="2 5" />
          <circle cx="110" cy="70" r="28" fill="none" stroke="#5c8dff" strokeWidth="1.4" />
          <path d="M82 70h56M110 42v56" stroke="rgba(92,141,255,0.4)" />
          <circle cx="110" cy="70" r="7" fill="#f2c94c" />
        </svg>
      );
    case "calibration":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <circle cx="110" cy="70" r="40" fill="rgba(201,58,34,0.22)" stroke="#e0603f" strokeWidth="1.5" />
          <circle cx="110" cy="70" r="30" fill="none" stroke="rgba(244,239,226,0.32)" strokeDasharray="2 5" />
          <text x="110" y="84" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="38" fill="#f4efe2">
            α
          </text>
          <path d="M32 110h44M144 110h44" stroke="rgba(244,239,226,0.25)" />
        </svg>
      );
    case "proxima":
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <circle cx="110" cy="70" r="52" fill="none" stroke="rgba(244,239,226,0.14)" strokeDasharray="1 8" />
          <circle cx="78" cy="64" r="3" fill="#f4efe2" />
          <circle cx="86" cy="70" r="2.2" fill="#f2c94c" />
          <circle cx="148" cy="44" r="4.5" fill="#e0603f" />
          <circle cx="148" cy="44" r="15" fill="rgba(224,96,63,0.18)" />
          <path d="M86 70 C 106 70, 118 52, 136 46" fill="none" stroke="rgba(224,96,63,0.5)" strokeDasharray="2 4" />
          <circle cx="46" cy="104" r="1.5" fill="rgba(244,239,226,0.5)" />
          <circle cx="182" cy="100" r="1.5" fill="rgba(244,239,226,0.5)" />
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
            <span className="eyebrow-index">Logbook</span> Making of
          </p>
          <h1>
            How this place <em>got built.</em>
          </h1>
          <p className="logbook-lede">
            Six notes from making your Christmas gift: the idea, the board, the signal, the plates,
            the calibration and one quiet hidden star. Everything here is real, with no borrowed
            history, no pretend screenshots.
          </p>
        </div>
        <dl className="logbook-facts" aria-label="Facts about the build">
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
                  <ArtifactGlyph artifact={entry.artifact} />
                  <span className="log-entry-art-label">Artifact {entry.no}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <footer className="logbook-end">
        <p className="eyebrow">
          <span className="eyebrow-index">End</span> Of the logbook
        </p>
        <h2>
          Here&rsquo;s to the things <em>you&rsquo;ll take apart next.</em>
        </h2>
        <p>
          This site was made as a Christmas gift for Jeffrey Agadia, with care, a few late nights
          and a great deal of curiosity. Merry Christmas, Jeffrey. Here&rsquo;s to a year full of
          good questions and better answers.
        </p>
        <div className="logbook-end-actions">
          <Link className="btn btn-primary" href="/overlord">
            Try the Calibration <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link className="btn btn-ghost" href="/signal">
            Revisit the Signal Room
          </Link>
        </div>
      </footer>
    </div>
  );
}
