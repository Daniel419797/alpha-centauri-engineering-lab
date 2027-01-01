"use client";

import { Box, Layers, PcCase, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MachineView } from "./machine-scene";

const CHAPTERS = [
  { id: "top", no: "01", label: "Gift", href: "#top" },
  { id: "machine", no: "02", label: "Machine", href: "#machine" },
  { id: "signal-room", no: "03", label: "Signal", href: "#signal-room" },
  { id: "atlas", no: "04", label: "Atlas", href: "/atlas" },
  { id: "console", no: "05", label: "Console", href: "#console" },
  { id: "note", no: "06", label: "Note", href: "#note" },
  { id: "calibration", no: "07", label: "Calibration", href: "#calibration" },
] as const;

export type ChapterRailProps = {
  view: MachineView;
  onViewChange: (view: MachineView) => void;
  onResetView: () => void;
  resetDisabled: boolean;
};

/**
 * Orbital dock: one fixed glass bar along the bottom of the homepage with the
 * seven chapters, the three machine views and Reset view. The thin top rail
 * tracks how far the persistent board has travelled into the workbench.
 */
export function ChapterRail({
  view,
  onViewChange,
  onResetView,
  resetDisabled,
}: ChapterRailProps) {
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const sections = CHAPTERS.filter((chapter) => chapter.href.startsWith("#")).map((chapter) =>
      document.getElementById(chapter.id),
    ).filter((node): node is HTMLElement => node !== null);
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: [0, 0.01, 0.25, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));

    const onHash = () => {
      const id = window.location.hash.replace("#", "");
      if (id && CHAPTERS.some((chapter) => chapter.id === id)) setActive(id);
    };
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return (
    <nav className="chapter-rail" aria-label="Chapters and machine view">
      <div className="dock-progress" aria-hidden="true">
        <span className="dock-progress-fill" />
      </div>
      <div className="dock-chapters">
        <ol>
          {CHAPTERS.map((chapter) => {
            const current = active === chapter.id;
            return (
              <li key={chapter.id}>
                {chapter.href.startsWith("#") ? (
                  <a
                    href={chapter.href}
                    className={current ? "is-active" : undefined}
                    aria-current={current ? "location" : undefined}
                  >
                    <span className="chapter-rail-no">{chapter.no}</span>
                    <span className="chapter-rail-mark" aria-hidden="true" />
                    <span className="chapter-rail-label">{chapter.label}</span>
                  </a>
                ) : (
                  <Link href={chapter.href} className={current ? "is-active" : undefined}>
                    <span className="chapter-rail-no">{chapter.no}</span>
                    <span className="chapter-rail-mark" aria-hidden="true" />
                    <span className="chapter-rail-label">{chapter.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="dock-view">
        <div className="segmented" role="group" aria-label="Machine view">
          <button
            type="button"
            aria-pressed={view === "assembled"}
            onClick={() => onViewChange("assembled")}
          >
            <Box size={13} aria-hidden="true" />
            Assembled
          </button>
          <button
            type="button"
            aria-pressed={view === "exploded"}
            onClick={() => onViewChange("exploded")}
          >
            <Layers size={13} aria-hidden="true" />
            Exploded
          </button>
          <button
            type="button"
            aria-pressed={view === "tower"}
            onClick={() => onViewChange("tower")}
          >
            <PcCase size={13} aria-hidden="true" />
            Full build
          </button>
        </div>
        <button
          type="button"
          className="stage-tool-btn dock-reset"
          onClick={onResetView}
          disabled={resetDisabled}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Reset view
        </button>
      </div>
    </nav>
  );
}
