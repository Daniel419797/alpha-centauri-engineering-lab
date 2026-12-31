import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ATLAS_BY_ID } from "@/lib/atlas-data";
import { ChapterNext } from "./chapter-next";
import { HARDWARE } from "./hardware-data";

/**
 * Cobalt typographic band between the machine and the console: a pull quote,
 * a way into the Signal Room, and a plain strip of the six Atlas plates.
 */
export function SignalInterstitial() {
  return (
    <section
      className="signal-interlude"
      id="signal-room"
      data-chapter="signal"
      aria-labelledby="signal-interlude-title"
    >
      <div className="signal-interlude-inner">
        <p className="eyebrow">
          <span className="eyebrow-index">03</span> The Signal Room
        </p>

        <blockquote className="interlude-quote">
          <h2 id="signal-interlude-title" className="interlude-quote-text">
            Every answer starts as a single signal.
          </h2>
        </blockquote>

        <div className="interlude-body">
          <p className="interlude-lede">
            Five short chapters trace one simulated keypress from the edge of the board, through
            memory and storage, and back out again. Think of it as a slow-motion replay of a very
            fast thought — an illustration, not a measurement.
          </p>
          <div className="interlude-actions">
            <Link className="btn btn-light" href="/signal">
              Open the Signal Room
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <span className="interlude-meta">5 chapters · 22 simulated seconds</span>
          </div>
        </div>

        <div className="blueprint-strip-wrap">
          <p className="blueprint-strip-label">The six plates</p>
          <div className="blueprint-strip">
            {HARDWARE.map((part) => {
              const plate = ATLAS_BY_ID[part.id];
              return (
                <Link key={part.id} href={`/atlas/${part.id}`} className="blueprint-chip">
                  <span className="blueprint-chip-top">
                    <span className="blueprint-chip-no">{plate.plateNo}</span>
                    <span className="blueprint-chip-short">{part.short}</span>
                  </span>
                  <span className="blueprint-chip-name">{part.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <p className="interlude-fine">
          Simulated passage only. Nothing on this page measures hardware.
        </p>

        <ChapterNext
          index="04"
          title="Ask the machine"
          href="#console"
          blurb="A little terminal that lives in this page. Say hello, look around, and try a few commands."
        />
      </div>
    </section>
  );
}
