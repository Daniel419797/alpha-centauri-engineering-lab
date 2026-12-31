import { ArrowRight, Stamp } from "lucide-react";
import Link from "next/link";

/**
 * Post-note pointer: after the letter, the page quietly suggests the next ritual.
 */
export function CalibrationPointer() {
  return (
    <section
      className="post-note"
      id="calibration"
      data-chapter="calibration"
      aria-labelledby="calibration-pointer-title"
    >
      <div className="post-note-inner">
        <div className="post-note-seal" aria-hidden="true">
          <span>α</span>
        </div>
        <div className="post-note-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">06</span> Calibration
          </p>
          <h2 id="calibration-pointer-title">
            A small ceremony, <em>and a certificate.</em>
          </h2>
          <p>
            Before you go: set the clock, balance the fabric, then press the wax seal until it sets.
            Do all three and your certificate as Schema Overlord is ready — signed by Daniel and
            made to be printed.
          </p>
        </div>
        <div className="post-note-actions">
          <Link className="btn btn-primary" href="/overlord">
            <Stamp size={16} aria-hidden="true" />
            The Overlord&rsquo;s Calibration
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="post-note-meta">Certificate AC-2026-1225 · printable · about a minute</p>
          <Link className="post-note-alt" href="/logbook">
            Read how this gift came together in the Logbook <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
