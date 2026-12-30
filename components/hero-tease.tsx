"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { HeroTeaseSceneProps } from "./hero-tease-scene";

const HeroTeaseScene = dynamic<HeroTeaseSceneProps>(() => import("./hero-tease-scene"), {
  ssr: false,
  loading: () => (
    <div className="hero-tease-loading" role="presentation">
      <span className="hero-tease-loading-ring" aria-hidden="true" />
      <span>Lighting the board…</span>
    </div>
  ),
});

class TeaseBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

function TeaseOrbits() {
  return (
    <svg className="hero-tease-orbits" viewBox="0 0 560 560" aria-hidden="true">
      <defs>
        <radialGradient id="teaseCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e59b5e" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#c9753c" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#c9753c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="280" cy="280" r="252" fill="url(#teaseCore)" />
      <circle cx="280" cy="280" r="252" fill="none" stroke="#f1ece1" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="1 14" />
      <g className="orbit-spin orbit-spin-a">
        <ellipse cx="280" cy="280" rx="244" ry="104" fill="none" stroke="#e59b5e" strokeOpacity="0.36" strokeWidth="1" transform="rotate(-18 280 280)" />
        <circle cx="468" cy="212" r="4" fill="#ffdfb6" />
      </g>
      <g className="orbit-spin orbit-spin-b">
        <ellipse cx="280" cy="280" rx="238" ry="88" fill="none" stroke="#f1ece1" strokeOpacity="0.16" strokeWidth="1" transform="rotate(24 280 280)" />
        <circle cx="88" cy="330" r="3" fill="#d8e9ff" />
      </g>
      <g className="orbit-spin orbit-spin-c">
        <ellipse cx="280" cy="280" rx="226" ry="122" fill="none" stroke="#c9e36b" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 7" transform="rotate(-64 280 280)" />
      </g>
      <g stroke="#f1ece1" strokeOpacity="0.08" strokeWidth="1">
        <path d="M280 18v44M280 498v44M18 280h44M498 280h44" />
      </g>
    </svg>
  );
}

/**
 * The hero's live 3D board: a quiet, slowly orbiting preview of the machine
 * that hands off to the full workbench. Degrades to a still emblem without WebGL.
 */
export function HeroTease() {
  const reducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState<"probing" | "ready" | "failed">("probing");

  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
      if (!gl) {
        setStatus("failed");
        return;
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);

  return (
    <div className={`hero-tease ${status === "failed" ? "is-fallback" : ""}`}>
      <div className="hero-tease-frame">
        <TeaseOrbits />
        {status === "ready" ? (
          <TeaseBoundary onFail={() => setStatus("failed")}>
            <HeroTeaseScene reducedMotion={reducedMotion} onContextLost={() => setStatus("failed")} />
          </TeaseBoundary>
        ) : status === "failed" ? (
          <div className="hero-tease-fallback" role="img" aria-label="Alpha Centauri concept motherboard emblem">
            <span className="hero-tease-fallback-mark" aria-hidden="true">
              α
            </span>
            <p className="hero-tease-fallback-title">AC-01 · CONCEPT BOARD</p>
            <p className="hero-tease-fallback-note">
              3D preview unavailable here — the full schematic workbench below still works.
            </p>
          </div>
        ) : (
          <div className="hero-tease-loading" role="presentation">
            <span className="hero-tease-loading-ring" aria-hidden="true" />
            <span>Lighting the board…</span>
          </div>
        )}

        <div className="hero-tease-marker hero-tease-marker-a" aria-hidden="true">
          <i />
          <span>01 · CENTRAL PROCESSOR</span>
        </div>
        <div className="hero-tease-marker hero-tease-marker-b" aria-hidden="true">
          <i />
          <span>02 · SYSTEM MEMORY</span>
        </div>
      </div>
      <div className="hero-tease-fig">
        <strong>FIG. 01 — LIVE 3D TEASE</strong>
        <span>THE MACHINE RISES INTO THE HERO</span>
        <span>α-CENTAURI · AC-01</span>
      </div>
    </div>
  );
}
