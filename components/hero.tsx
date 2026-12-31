"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCallback, useRef, type MouseEvent } from "react";
import { requestHandoff, requestOpenNote } from "@/lib/gift-events";
import { HeroTease } from "./hero-tease";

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
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-anim hero-anim-1">
            <span>From Daniel</span>
            <span className="eyebrow-sep" aria-hidden="true">/</span>
            <span>Christmas 2026</span>
          </p>
          <h1 id="hero-title" className="hero-title hero-anim hero-anim-2">
            For the mind that takes <span className="hero-mark">things apart.</span>
          </h1>
          <p className="hero-lede hero-anim hero-anim-3">
            Merry Christmas, Jeffrey. I made this one just for you: a machine to take apart, a few
            things to tinker with, and a letter from me. Take your time and look around. There&apos;s
            no wrong place to start.
          </p>
          <div className="hero-actions hero-anim hero-anim-4">
            <a className="btn btn-primary" href="#machine" onClick={handleExplore}>
              Open the workbench
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <button className="btn btn-ghost" type="button" onClick={requestOpenNote}>
              Read your note
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="hero-fine hero-anim hero-anim-4">
            A concept motherboard in real 3D, made for you to turn over and explore, now with a full showcase build. Everything it
            does here is a simulation.
          </p>
        </div>
        <div className="hero-anim hero-anim-art hero-art-wrap">
          <HeroTease />
        </div>
      </div>
      <div className="hero-meta hero-anim hero-anim-5">
        <span>
          Made for Jeffrey Agadia <span aria-hidden="true">·</span> Schema Overlord
        </span>
        <span className="hero-meta-mid">Alpha Centauri · Engineering Division</span>
        <a className="hero-meta-cue" href="#machine">
          Start with the machine <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
