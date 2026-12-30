"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { subscribeToOpenNote } from "@/lib/gift-events";
import { readNoteProgress, writeNoteProgress } from "@/lib/progress";

function EnvelopeArt() {
  return (
    <svg className="envelope-svg" viewBox="0 0 520 350" role="presentation" aria-hidden="true">
      <defs>
        <linearGradient id="envPaper" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#f8f3e8" />
          <stop offset="100%" stopColor="#e7dfce" />
        </linearGradient>
        <linearGradient id="envFlap" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#f3ecdf" />
          <stop offset="100%" stopColor="#e2d8c4" />
        </linearGradient>
        <radialGradient id="envSeal" cx="36%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffd5a6" />
          <stop offset="46%" stopColor="#e39a5b" />
          <stop offset="100%" stopColor="#99501f" />
        </radialGradient>
        <filter id="sealShadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#2a1206" floodOpacity="0.45" />
        </filter>
        <clipPath id="sealLeftClip">
          <rect x="196" y="136" width="64" height="120" />
        </clipPath>
        <clipPath id="sealRightClip">
          <rect x="260" y="136" width="64" height="120" />
        </clipPath>
        <linearGradient id="sealCrackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2d1607" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#2d1607" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      <rect x="10" y="14" width="500" height="322" rx="16" fill="url(#envPaper)" stroke="rgba(31,24,16,0.16)" strokeWidth="1.5" />
      <g className="envelope-flap">
        <path
          d="M10 30 Q10 14 26 14 L494 14 Q510 14 510 30 L281 191 Q260 205 239 191 Z"
          fill="url(#envFlap)"
          stroke="rgba(31,24,16,0.16)"
          strokeWidth="1.5"
        />
        <path d="M10 336 L224 201 M510 336 L296 201" fill="none" stroke="rgba(31,24,16,0.1)" strokeWidth="1.2" />
      </g>
      <path d="M10 34 L10 336 M510 34 L510 336" fill="none" stroke="rgba(31,24,16,0.08)" strokeWidth="1.2" />

      {/* address block */}
      <g fontFamily="var(--font-jetbrains-mono), monospace" fill="#3a3228">
        <text x="46" y="234" fontSize="9.5" letterSpacing="2.2" fillOpacity="0.55">
          TO
        </text>
        <text x="46" y="258" fontSize="15" letterSpacing="1.6" fontWeight="600">
          JEFFREY AGADIA
        </text>
        <text x="46" y="280" fontSize="11" letterSpacing="2" fillOpacity="0.72">
          SCHEMA OVERLORD
        </text>
        <text x="46" y="304" fontSize="9.5" letterSpacing="1.8" fill="#9c5a2a">
          OPEN WHEN CURIOUS
        </text>
      </g>

      {/* postmark */}
      <g transform="translate(444 76)" fill="none" stroke="#3a3228" strokeOpacity="0.42">
        <circle r="31" strokeWidth="1.3" />
        <circle r="23" strokeWidth="1" strokeDasharray="2 4" />
        <path d="M-38 22h76M-44 30h88" strokeWidth="1" />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fontFamily="var(--font-jetbrains-mono), monospace"
          fontSize="10.5"
          letterSpacing="1.2"
          fill="#3a3228"
          fillOpacity="0.7"
          stroke="none"
        >
          25 · XII
        </text>
        <text
          x="0"
          y="36"
          textAnchor="middle"
          fontFamily="var(--font-jetbrains-mono), monospace"
          fontSize="8.5"
          letterSpacing="2"
          fill="#3a3228"
          fillOpacity="0.55"
          stroke="none"
        >
          2026
        </text>
      </g>

      {/* signature line bottom right */}
      <g fontFamily="var(--font-jetbrains-mono), monospace" textAnchor="end" fill="#3a3228">
        <text x="486" y="298" fontSize="9" letterSpacing="1.8" fillOpacity="0.55">
          ALPHA CENTAURI
        </text>
        <text x="486" y="314" fontSize="8.5" letterSpacing="1.6" fill="#9c5a2a" fillOpacity="0.85">
          CHRISTMAS 2026
        </text>
      </g>

      {/* wax seal, split into two halves so the crack can open and later be resealed */}
      <g className="envelope-seal">
        <g clipPath="url(#sealLeftClip)" className="envelope-seal-half envelope-seal-half-l">
          <g filter="url(#sealShadow)">
            <circle cx="260" cy="196" r="48" fill="url(#envSeal)" />
            <circle cx="260" cy="196" r="39" fill="none" stroke="rgba(46,20,6,0.4)" strokeWidth="1.4" strokeDasharray="2 5" />
            <circle cx="260" cy="196" r="44" fill="none" stroke="rgba(255,224,190,0.28)" strokeWidth="1" />
          </g>
          <text
            x="260"
            y="213"
            textAnchor="middle"
            fontFamily="var(--font-instrument-serif), Georgia, serif"
            fontStyle="italic"
            fontSize="50"
            fill="#2d1607"
          >
            α
          </text>
        </g>
        <g clipPath="url(#sealRightClip)" className="envelope-seal-half envelope-seal-half-r">
          <g filter="url(#sealShadow)">
            <circle cx="260" cy="196" r="48" fill="url(#envSeal)" />
            <circle cx="260" cy="196" r="39" fill="none" stroke="rgba(46,20,6,0.4)" strokeWidth="1.4" strokeDasharray="2 5" />
            <circle cx="260" cy="196" r="44" fill="none" stroke="rgba(255,224,190,0.28)" strokeWidth="1" />
          </g>
          <text
            x="260"
            y="213"
            textAnchor="middle"
            fontFamily="var(--font-instrument-serif), Georgia, serif"
            fontStyle="italic"
            fontSize="50"
            fill="#2d1607"
          >
            α
          </text>
        </g>
      </g>
      <path
        className="envelope-seal-crack"
        d="M260 152 L255 176 L264 190 L254 208 L262 224 L259 240"
        fill="none"
        stroke="url(#sealCrackGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NoteSection() {
  const [open, setOpen] = useState(false);
  const [cracked, setCracked] = useState(false);
  const [justSealed, setJustSealed] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCracked(readNoteProgress().opened);
  }, []);

  const openDialog = useCallback(() => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      lastFocusRef.current = document.activeElement;
    }
    setCracked(true);
    setJustSealed(false);
    writeNoteProgress(true);
    setOpen(true);
  }, []);

  const closeDialog = useCallback(() => setOpen(false), []);

  const sealAgain = useCallback(() => {
    setCracked(false);
    writeNoteProgress(false);
    setJustSealed(true);
    setOpen(false);
  }, []);

  useEffect(() => subscribeToOpenNote(openDialog), [openDialog]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((node) => !node.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeEl = document.activeElement;
      if (event.shiftKey) {
        if (activeEl === first || !dialogRef.current.contains(activeEl)) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeEl === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      const previous = lastFocusRef.current;
      if (previous && document.contains(previous)) {
        window.requestAnimationFrame(() => previous.focus({ preventScroll: true }));
      }
    };
  }, [open, closeDialog]);

  const hint = open
    ? "Reading Daniel's note…"
    : justSealed
      ? "Sealed again. Press the seal to open."
      : cracked
        ? "Seal cracked — press it to read the note again."
        : "Press the seal to open";

  return (
    <section className="note-section" id="note" data-chapter="note" aria-labelledby="note-section-title">
      <div className="note-backdrop-decor" aria-hidden="true" />
      <div className="note-inner">
        <div className="note-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">03</span> A NOTE FROM DANIEL
          </p>
          <h2 id="note-section-title">
            Some things are <em>better on paper.</em>
          </h2>
          <p className="note-lede">
            A few words for you, Jeffrey — sealed, stamped, and waiting. It won&apos;t take
            long. Open it whenever you&apos;re ready.
          </p>
          <div className="note-points" aria-hidden="true">
            <span>SEALED 25 · XII · 2026</span>
            <span>ONE OF ONE</span>
          </div>
        </div>
        <div className="note-stage">
          <div className="note-stage-ring" aria-hidden="true" />
          <button
            type="button"
            className={`envelope ${cracked ? "is-cracked" : ""} ${open ? "is-open" : ""}`}
            onClick={openDialog}
            aria-haspopup="dialog"
            aria-label={cracked ? "Re-open your note from Daniel" : "Open your note from Daniel"}
          >
            <EnvelopeArt />
          </button>
          <p className="envelope-hint" role="status" aria-live="polite">
            <span className="envelope-hint-dot" aria-hidden="true" />
            {hint}
          </p>
        </div>
      </div>

      {open && (
        <div
          className="note-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <article
            ref={dialogRef}
            className="letter"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-title"
            aria-describedby="note-body"
          >
            <span className="letter-crease letter-crease-a" aria-hidden="true" />
            <span className="letter-crease letter-crease-b" aria-hidden="true" />
            <button ref={closeRef} type="button" className="letter-close" onClick={closeDialog} aria-label="Close dialog">
              <X size={18} aria-hidden="true" />
            </button>
            <div className="letter-letterhead">
              <span className="letter-seal" aria-hidden="true">
                α
              </span>
              <div>
                <p className="letter-from">FROM DANIEL · TO JEFFREY</p>
                <p className="letter-date">CHRISTMAS · 25 DECEMBER 2026</p>
              </div>
            </div>
            <h2 id="note-title">Jeffrey,</h2>
            <div id="note-body" className="letter-body">
              <p>Merry Christmas, bro.</p>
              <p>
                I wanted to make you something different. A little corner of the internet
                shaped around the things you enjoy: engineering, systems, and understanding
                how things work beneath the surface.
              </p>
              <p>
                Keep questioning things. Keep building. Keep pushing beyond what is
                ordinary. I hope the coming year brings you bigger problems to solve, better
                ideas to explore, and the opportunity to bring them to life.
              </p>
            </div>
            <div className="letter-signoff">
              <span className="letter-signature">Daniel</span>
              <span className="letter-signature-note">from Daniel, with care</span>
            </div>
            <div className="letter-footer">
              <span>ALPHA CENTAURI · ENGINEERING DIVISION</span>
              <div className="letter-footer-actions">
                <button type="button" className="letter-reseal" onClick={sealAgain}>
                  Seal it again
                </button>
                <button type="button" className="letter-dismiss" onClick={closeDialog}>
                  Close note
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
