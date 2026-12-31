"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { HeroTeaseSceneProps } from "./hero-tease-scene";

const HeroTeaseScene = dynamic<HeroTeaseSceneProps>(() => import("./hero-tease-scene"), {
  ssr: false,
  loading: () => (
    <div className="hero-tease-loading" role="presentation">
      <span>Setting up the board…</span>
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

/**
 * The hero's live 3D board: a quiet, slowly turning preview of the machine
 * that hands off to the full workbench. Degrades to a still note without WebGL.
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
        {status === "ready" ? (
          <TeaseBoundary onFail={() => setStatus("failed")}>
            <HeroTeaseScene reducedMotion={reducedMotion} onContextLost={() => setStatus("failed")} />
          </TeaseBoundary>
        ) : status === "failed" ? (
          <div className="hero-tease-fallback" role="img" aria-label="Alpha Centauri concept motherboard emblem">
            <span className="hero-tease-fallback-mark" aria-hidden="true">
              α
            </span>
            <p className="hero-tease-fallback-title">AC-01 concept board</p>
            <p className="hero-tease-fallback-note">
              No 3D in this browser — no trouble. The flat schematic workbench below still works.
            </p>
          </div>
        ) : (
          <div className="hero-tease-loading" role="presentation">
            <span>Setting up the board…</span>
          </div>
        )}

        <span className="hero-tease-marker hero-tease-marker-a" aria-hidden="true">
          Processor
        </span>
        <span className="hero-tease-marker hero-tease-marker-b" aria-hidden="true">
          System memory
        </span>
      </div>
      <div className="hero-tease-fig">
        <span className="hero-tease-fig-strong">AC-01 · live 3D concept board</span>
        <span>Illustrative simulation</span>
      </div>
    </div>
  );
}
