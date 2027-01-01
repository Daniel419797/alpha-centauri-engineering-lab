"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCallback, useRef, type MouseEvent } from "react";
import { requestHandoff, requestOpenNote } from "@/lib/gift-events";

export type HeroProps = {
  sceneFailed: boolean;
  statusText: string;
};

export function Hero({ sceneFailed, statusText }: HeroProps) {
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
            A concept motherboard in real 3D, made for you to turn over and explore, now with a full
            showcase build. Everything it does here is a simulation.
          </p>
        </div>

        <div className="hero-anim hero-anim-art hero-art-wrap">
          <div className={`hero-tease ${sceneFailed ? "is-fallback" : ""}`}>
            <div className="hero-tease-frame">
              {sceneFailed && (
                <div
                  className="hero-tease-fallback"
                  role="img"
                  aria-label="Alpha Centauri concept motherboard emblem"
                >
                  <span className="hero-tease-fallback-mark" aria-hidden="true">
                    α
                  </span>
                  <p className="hero-tease-fallback-title">AC-01 concept board</p>
                  <p className="hero-tease-fallback-note">
                    No 3D in this browser? No trouble. The flat schematic workbench below still
                    works.
                  </p>
                </div>
              )}
              <span className="hero-tease-marker hero-tease-marker-a" aria-hidden="true">
                Processor
              </span>
              <span className="hero-tease-marker hero-tease-marker-b" aria-hidden="true">
                System memory
              </span>
              <span className="hero-tease-corner hero-tease-corner-tl" aria-hidden="true" />
              <span className="hero-tease-corner hero-tease-corner-tr" aria-hidden="true" />
              <span className="hero-tease-corner hero-tease-corner-bl" aria-hidden="true" />
              <span className="hero-tease-corner hero-tease-corner-br" aria-hidden="true" />
            </div>

            <div className="hero-tease-fig">
              <span className="hero-tease-fig-strong">AC-01 · live 3D concept board</span>
              <span>Illustrative simulation</span>
            </div>

            <aside className="telemetry-card" aria-label="Illustrative telemetry">
              <div className="telemetry-top">
                <span className="telemetry-dot" aria-hidden="true" />
                <span>{statusText}</span>
              </div>
              <div className="telemetry-gauge-row">
                <div className="telemetry-gauge">
                  <svg viewBox="0 0 70 70" fill="none" aria-hidden="true">
                    <circle cx="35" cy="35" r="28" stroke="rgba(170,202,245,0.16)" strokeWidth="4" />
                    <circle
                      cx="35"
                      cy="35"
                      r="28"
                      stroke="url(#telemetryGauge)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="127 176"
                    />
                    <defs>
                      <linearGradient id="telemetryGauge" x1="8" y1="8" x2="60" y2="62">
                        <stop stopColor="#ffc57b" />
                        <stop offset="0.55" stopColor="#8fcaff" />
                        <stop offset="1" stopColor="#5b95ff" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="telemetry-gauge-value">
                    <b>72</b>
                    <small>MHz</small>
                  </span>
                </div>
                <div className="telemetry-gauge-copy">
                  <span className="telemetry-k">CPU clock</span>
                  <span className="telemetry-v">Locked</span>
                  <span className="telemetry-t">target 72 ±2</span>
                </div>
              </div>
              <div className="telemetry-divider" />
              <div className="telemetry-row">
                <span className="telemetry-k">Fabric</span>
                <span className="telemetry-v">50 MHz</span>
              </div>
              <div className="telemetry-row">
                <span className="telemetry-k">Board</span>
                <span className="telemetry-v">AC-01</span>
              </div>
              <div className="telemetry-row">
                <span className="telemetry-k">State</span>
                <span className="telemetry-v is-amber">Simulated</span>
              </div>
              <div className="telemetry-meter" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <p className="telemetry-fine">Illustrative values only</p>
            </aside>
          </div>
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
