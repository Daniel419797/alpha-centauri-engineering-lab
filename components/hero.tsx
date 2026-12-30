"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCallback, useRef, type MouseEvent } from "react";
import { requestHandoff, requestOpenNote } from "@/lib/gift-events";
import { HeroTease } from "./hero-tease";

function Spark() {
  return (
    <svg className="spark" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path
        d="M8 0c.45 4.6 3.4 7.55 8 8-4.6.45-7.55 3.4-8 8-.45-4.6-3.4-7.55-8-8 4.6-.45 7.55-3.4 8-8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Hero() {
  const handoffTimer = useRef<number | null>(null);

  const handleExplore = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const hero = event.currentTarget.closest(".hero");
    const machine = document.getElementById("machine");
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    hero?.classList.add("is-handoff");
    requestHandoff();
    machine?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (window.location.hash !== "#machine") {
      window.history.replaceState(null, "", "#machine");
    }
    if (handoffTimer.current) window.clearTimeout(handoffTimer.current);
    handoffTimer.current = window.setTimeout(() => {
      hero?.classList.remove("is-handoff");
    }, 1400);
  }, []);

  return (
    <section className="hero" id="top" data-chapter="gift" aria-labelledby="hero-title">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="hero-gridlines" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-anim hero-anim-1">
            <Spark />
            <span>FROM DANIEL</span>
            <i aria-hidden="true" />
            <span>CHRISTMAS 2026</span>
          </p>
          <h1 id="hero-title" className="hero-title hero-anim hero-anim-2">
            <span>For the mind</span>
            <span>that takes</span>
            <em>things apart.</em>
          </h1>
          <p className="hero-lede hero-anim hero-anim-3">
            Merry Christmas, Jeffrey. I built you a small observatory for the way you think —
            with a machine at its centre that you can turn, open and understand.{" "}
            <em>Go on. Take it apart.</em>
          </p>
          <div className="hero-actions hero-anim hero-anim-4">
            <a className="btn btn-primary" href="#machine" onClick={handleExplore}>
              Explore the machine
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <button className="btn btn-ghost" type="button" onClick={requestOpenNote}>
              Read your note
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="hero-fine hero-anim hero-anim-4">
            A concept board in real 3D · all activity is a local, illustrative simulation.
          </p>
        </div>
        <div className="hero-anim hero-anim-art hero-art-wrap">
          <HeroTease />
        </div>
      </div>
      <div className="hero-meta hero-anim hero-anim-5">
        <span>
          JEFFREY AGADIA <i aria-hidden="true">—</i> <b>SCHEMA OVERLORD</b>
        </span>
        <span className="hero-meta-mid">ENGINEERING, WITH INTENT.</span>
        <a className="hero-meta-cue" href="#machine">
          SCROLL TO EXPLORE <span aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
