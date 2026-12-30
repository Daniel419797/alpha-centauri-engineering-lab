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
            <span className="eyebrow-index">04</span> AFTER THE NOTE
          </p>
          <h2 id="calibration-pointer-title">
            A note is a beginning. <em>Now calibrate.</em>
          </h2>
          <p>
            Three small instruments stand between a good machine and a legendary one: tune
            the clock, balance the fabric, seal the wax. The certificate is waiting for the
            Schema Overlord.
          </p>
        </div>
        <div className="post-note-actions">
          <Link className="btn btn-primary" href="/overlord">
            <Stamp size={16} aria-hidden="true" />
            The Overlord&apos;s Calibration
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="post-note-meta">Certificate no. AC-2026-1225 · printable · about a minute</p>
          <Link className="post-note-alt" href="/logbook">
            Or read the making-of Logbook <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
