"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Keyboard, Printer } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { ATLAS_BY_ID, ATLAS_PLATES, atlasNeighbours } from "@/lib/atlas-data";
import type { HardwareId } from "./hardware-data";
import { AtlasArt } from "./atlas-art";

export function AtlasView({ partId }: { partId: HardwareId }) {
  const router = useRouter();
  const plate = ATLAS_BY_ID[partId];
  const { prev, next } = atlasNeighbours(partId);

  const go = useCallback(
    (id: HardwareId) => {
      router.push(`/atlas/${id}`);
    },
    [router],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(prev.id);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(next.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go, next.id, prev.id]);

  return (
    <div className="atlas" data-part={plate.id}>
      <aside className="atlas-side" aria-label="Specimen plates">
        <p className="mono-label">SPECIMEN ATLAS</p>
        <h2 className="atlas-side-title">
          Six plates from <em>one board.</em>
        </h2>
        <p className="atlas-side-copy">
          A field guide to the concept machine — part drawing, lab note and a little philosophy
          on the side.
        </p>
        <ol className="atlas-plate-list">
          {ATLAS_PLATES.map((item) => {
            const active = item.id === plate.id;
            return (
              <li key={item.id}>
                <Link
                  href={`/atlas/${item.id}`}
                  className={active ? "is-active" : undefined}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="atlas-plate-no">{item.plateNo}</span>
                  <span className="atlas-plate-name">
                    <strong>{item.titleLead}</strong> {item.titleEm}
                  </span>
                  <span className="atlas-plate-role">{ATLAS_BY_ID[item.id].meta[0].value}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="atlas-side-foot">
          <p className="atlas-keyhint">
            <Keyboard size={13} aria-hidden="true" />
            <span>
              <kbd>←</kbd> <kbd>→</kbd> turn the plates
            </span>
          </p>
          <button type="button" className="atlas-print-btn" onClick={() => window.print()}>
            <Printer size={13} aria-hidden="true" /> Print this plate
          </button>
          <Link className="atlas-mini-link" href="/signal">
            Follow a signal through it <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      <article className="atlas-main" aria-labelledby="atlas-title">
        <div className="atlas-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">{plate.plateNo}</span> PLATE {plate.plateNo} / 06 ·{" "}
            {plate.meta[0].value.toUpperCase()}
          </p>
          <h1 id="atlas-title" className="atlas-title">
            <span>{plate.titleLead}</span> <em>{plate.titleEm}</em>
          </h1>
          <p className="atlas-lede">{plate.subtitle}</p>
          <p className="atlas-body">{plate.body}</p>

          <dl className="atlas-meta">
            {plate.meta.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="atlas-actions">
            <Link className="atlas-nav atlas-nav-prev" href={`/atlas/${prev.id}`} rel="prev">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>
                <small>Previous plate · {prev.plateNo}</small>
                {prev.titleLead} {prev.titleEm}
              </span>
            </Link>
            <Link className="atlas-nav atlas-nav-next" href={`/atlas/${next.id}`} rel="next">
              <span>
                <small>Next plate · {next.plateNo}</small>
                {next.titleLead} {next.titleEm}
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="atlas-figure-col">
          <figure className="atlas-art">
            <span className="corner corner-tl" aria-hidden="true" />
            <span className="corner corner-tr" aria-hidden="true" />
            <span className="corner corner-bl" aria-hidden="true" />
            <span className="corner corner-br" aria-hidden="true" />
            <figcaption className="art-tag">{plate.artCaption}</figcaption>
            <span className="art-tag art-tag-r">{plate.artRight[0]}</span>
            <span className="art-tag art-tag-r art-tag-r2">{plate.artRight[1]}</span>
            <span className="art-tag art-tag-r art-tag-r3">{plate.artRight[2]}</span>
            <div className="atlas-art-frame">
              <AtlasArt id={plate.id} />
            </div>
            <p className="atlas-art-caption">
              <span>α · AC-01</span>
              <span>{plate.artCaption}</span>
            </p>
          </figure>

          <div className="field-card">
            <div className="field-card-head">
              <span>FIELD CARD — {plate.plateNo} / LAB NOTE</span>
              <span aria-hidden="true">✦</span>
            </div>
            <p className="field-card-note">{plate.quote}</p>
            <div className="field-card-foot">
              <span className="field-card-sign">{plate.quoteAttribution}</span>
              <span className="field-card-stamp" aria-hidden="true">
                AC · 2026
              </span>
            </div>
          </div>
        </div>
      </article>

      <div className="atlas-filmstrip" aria-label="All specimen plates">
        <div className="atlas-filmstrip-head">
          <p className="mono-label">THE FILMSTRIP · {plate.plateNo} OF 06 VIEWING</p>
          <p className="atlas-filmstrip-note">Use ← and → to turn the plates</p>
        </div>
        <div className="atlas-film-cards">
          {ATLAS_PLATES.map((item) => {
            const active = item.id === plate.id;
            return (
              <Link
                key={item.id}
                href={`/atlas/${item.id}`}
                className={`strip-card ${active ? "is-active" : ""}`.trim()}
                aria-current={active ? "page" : undefined}
              >
                <span className="strip-card-no">{item.plateNo}</span>
                <span className="strip-card-art" aria-hidden="true">
                  <span className="strip-card-glyph">α</span>
                </span>
                <span className="strip-card-name">{item.filmLabel}</span>
                <span className="strip-card-foot">PLATE {item.plateNo} / 06</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
