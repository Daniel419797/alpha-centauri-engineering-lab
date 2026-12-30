"use client";

import { useEffect, useState } from "react";

const CHAPTERS = [
  { id: "top", no: "01", label: "The Gift" },
  { id: "machine", no: "02", label: "The Machine" },
  { id: "signal-room", no: "03", label: "The Signal" },
  { id: "console", no: "04", label: "The Console" },
  { id: "note", no: "05", label: "The Note" },
  { id: "calibration", no: "06", label: "Calibration" },
] as const;

/**
 * Editorial chapter rail: a quiet fixed index on the homepage that marks
 * which chapter is crossing the middle of the viewport.
 */
export function ChapterRail() {
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const sections = CHAPTERS.map((chapter) => document.getElementById(chapter.id)).filter(
      (node): node is HTMLElement => node !== null,
    );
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
    <nav className="chapter-rail" aria-label="Chapters">
      <ol>
        {CHAPTERS.map((chapter) => {
          const current = active === chapter.id;
          return (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                className={current ? "is-active" : undefined}
                aria-current={current ? "location" : undefined}
              >
                <span className="chapter-rail-no">{chapter.no}</span>
                <span className="chapter-rail-mark" aria-hidden="true" />
                <span className="chapter-rail-label">{chapter.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
