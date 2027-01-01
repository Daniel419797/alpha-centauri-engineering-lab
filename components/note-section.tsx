"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { subscribeToOpenNote } from "@/lib/gift-events";
import { readNoteProgress, writeNoteProgress } from "@/lib/progress";

function EnvelopeArt() {
  return (
    <svg className="envelope-svg" viewBox="0 0 520 350" role="presentation" aria-hidden="true">
      <defs>
        <clipPath id="sealLeftClip">
          <rect x="196" y="136" width="64" height="120" />
        </clipPath>
        <clipPath id="sealRightClip">
          <rect x="260" y="136" width="64" height="120" />
        </clipPath>
      </defs>

      <rect
        x="10"
        y="14"
        width="500"
        height="322"
        rx="6"
        fill="#f8f3e6"
        stroke="#1a1813"
        strokeWidth="1.5"
      />
      <g className="envelope-flap">
        <path
          d="M10 20 Q10 14 16 14 L504 14 Q510 14 510 20 L281 191 Q260 205 239 191 Z"
          fill="#efe7d5"
          stroke="#1a1813"
          strokeWidth="1.5"
        />
        <path d="M10 336 L224 201 M510 336 L296 201" fill="none" stroke="rgba(26,24,19,0.28)" strokeWidth="1.2" />
      </g>

      {/* address block */}
      <g fontFamily="var(--font-sans), sans-serif" fill="#1a1813">
        <text x="46" y="234" fontSize="11" fillOpacity="0.6">
          To
        </text>
        <text x="46" y="260" fontSize="20" fontWeight="700" letterSpacing="0.4">
          Jeffrey Agadia
        </text>
        <text x="46" y="284" fontSize="13" fontWeight="600" fillOpacity="0.75">
          Schema Overlord
        </text>
        <text x="46" y="308" fontSize="11" fill="#c93a22" fontWeight="600">
          Open whenever you like
        </text>
      </g>

      {/* postmark */}
      <g transform="translate(444 76)" fill="none" stroke="#1a1813" strokeOpacity="0.55">
        <circle r="31" strokeWidth="1.3" />
        <circle r="23" strokeWidth="1" strokeDasharray="2 4" />
        <path d="M-38 22h76M-44 30h88" strokeWidth="1" />
        <text
          x="0"
          y="3"
          textAnchor="middle"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="11"
          fontWeight="600"
          fill="#1a1813"
          fillOpacity="0.75"
          stroke="none"
        >
          25 Dec
        </text>
        <text
          x="0"
          y="17"
          textAnchor="middle"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="9.5"
          fill="#1a1813"
          fillOpacity="0.6"
          stroke="none"
        >
          2026
        </text>
      </g>

      {/* signature line bottom right */}
      <g fontFamily="var(--font-sans), sans-serif" textAnchor="end" fill="#1a1813">
        <text x="486" y="300" fontSize="10" letterSpacing="1.4" fillOpacity="0.6">
          ALPHA CENTAURI
        </text>
        <text x="486" y="316" fontSize="10" fill="#c93a22" fontWeight="600">
          Christmas 2026
        </text>
      </g>

      {/* wax seal, split into two halves so the crack can open and later be resealed */}
      <g className="envelope-seal">
        <g clipPath="url(#sealLeftClip)" className="envelope-seal-half envelope-seal-half-l">
          <circle cx="260" cy="196" r="48" fill="#c93a22" />
          <circle cx="260" cy="196" r="39" fill="none" stroke="rgba(89,22,10,0.55)" strokeWidth="1.4" strokeDasharray="2 5" />
          <circle cx="260" cy="196" r="44" fill="none" stroke="rgba(255,240,225,0.35)" strokeWidth="1" />
          <text
            x="260"
            y="213"
            textAnchor="middle"
            fontFamily="var(--font-fraunces), Georgia, serif"
            fontStyle="italic"
            fontSize="50"
            fill="#f8f3e6"
          >
            α
          </text>
        </g>
        <g clipPath="url(#sealRightClip)" className="envelope-seal-half envelope-seal-half-r">
          <circle cx="260" cy="196" r="48" fill="#c93a22" />
          <circle cx="260" cy="196" r="39" fill="none" stroke="rgba(89,22,10,0.55)" strokeWidth="1.4" strokeDasharray="2 5" />
          <circle cx="260" cy="196" r="44" fill="none" stroke="rgba(255,240,225,0.35)" strokeWidth="1" />
          <text
            x="260"
            y="213"
            textAnchor="middle"
            fontFamily="var(--font-fraunces), Georgia, serif"
            fontStyle="italic"
            fontSize="50"
            fill="#f8f3e6"
          >
            α
          </text>
        </g>
      </g>
      <path
        className="envelope-seal-crack"
        d="M260 152 L255 176 L264 190 L254 208 L262 224 L259 240"
        fill="none"
        stroke="#5a1608"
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
        ? "Seal cracked. Press it to read the note again."
        : "Press the seal to open";

  return (
    <section className="note-section" id="note" data-chapter="note" aria-labelledby="note-section-title">
      <div className="note-inner">
        <div className="note-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">06</span> A note from Daniel
          </p>
          <h2 id="note-section-title">
            Some things are <em>better on paper.</em>
          </h2>
          <p className="note-lede">
            I wrote you a proper letter, the kind that&rsquo;s nicer to hold onto. It&rsquo;s sealed
            in wax, so open it whenever you&rsquo;re ready.
          </p>
        </div>
        <div className="note-stage">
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

      {open &&
        typeof document !== "undefined" &&
        createPortal(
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
                  I wanted to make you something you could actually get lost in, not a card you
                  read once, but a little workshop full of the things you love: a machine to take
                  apart, a console to poke at, some pages to wander through, and a certificate with
                  your name on it.
                </p>
                <p>
                  You have this way of looking at things. You notice how they fit together, you ask
                  the question after the obvious one, and you care enough to see what&apos;s really
                  going on underneath. That&apos;s one of my favourite things about you, and honestly
                  the world is better for it. So I built Alpha Centauri for you. Take your time with
                  it. There&apos;s no right order. Pull the machine apart, try the console, come back
                  to this letter whenever you like. It&apos;s yours.
                </p>
                <p>
                  Thank you for being such a good friend. This year I hope you get to work on things
                  that light you up, build things you&apos;re proud of, and spend your days with
                  people who see how much you give.
                </p>
                <p>Merry Christmas, Jeffrey. I hope you have the best day.</p>
              </div>
              <div className="letter-signoff">
                <span className="letter-signature">Daniel</span>
                <span className="letter-signature-note">Christmas 2026</span>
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
          </div>,
          document.body,
        )}
    </section>
  );
}
