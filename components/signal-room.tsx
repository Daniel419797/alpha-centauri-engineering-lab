"use client";

import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  MonitorOff,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Component, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChapterNext } from "@/components/chapter-next";
import { Reveal } from "@/components/reveal";
import { readSignalProgress, writeSignalProgress } from "@/lib/progress";
import {
  SIGNAL_CHAPTERS,
  SIGNAL_TOTAL_MS,
  chapterIndexForMs,
  formatSignalMs,
  type SignalChapter,
} from "@/lib/signal-data";
import type { SignalSceneProps } from "./signal-scene";

const SignalScene = dynamic<SignalSceneProps>(() => import("./signal-scene"), {
  ssr: false,
  loading: () => (
    <div className="signal-scene-loading" role="status">
      <span className="signal-loader-ring" aria-hidden="true" />
      <span>Tracing the signal…</span>
    </div>
  ),
});

class SignalBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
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

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function SignalFallback({ chapter }: { chapter: SignalChapter }) {
  return (
    <div className="signal-fallback" data-testid="signal-fallback">
      <p className="fallback-note">
        <MonitorOff size={13} aria-hidden="true" />
        3D view unavailable here — showing the signal schematic
      </p>
      <div className="signal-fallback-board" role="img" aria-label={`Schematic of the simulated signal path, now at chapter ${chapter.index}, ${chapter.title}`}>
        <div className="signal-fallback-flow">
          {SIGNAL_CHAPTERS.map((item, index) => {
            const state =
              item.id === chapter.id
                ? "is-current"
                : index < SIGNAL_CHAPTERS.indexOf(chapter)
                  ? "is-past"
                  : "";
            return (
              <div key={item.id} className={`signal-fallback-node ${state}`}>
                <span>{item.index}</span>
                <strong>{item.title}</strong>
                <small>{item.marker}</small>
              </div>
            );
          })}
        </div>
        <span className="signal-fallback-board-tag">AC-01 · SIMULATED SIGNAL PATH · NOT TELEMETRY</span>
      </div>
    </div>
  );
}

export function SignalRoom() {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [furthest, setFurthest] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const furthestRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const chapter = SIGNAL_CHAPTERS[chapterIndex];

  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
      if (!gl) {
        setSceneFailed(true);
        return;
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setSceneFailed(true);
    }
  }, []);

  // Restore local progress after hydration so the server HTML stays deterministic.
  useEffect(() => {
    const stored = readSignalProgress();
    const startChapter = Math.min(SIGNAL_CHAPTERS.length - 1, Math.max(0, stored.chapter));
    furthestRef.current = Math.min(SIGNAL_CHAPTERS.length - 1, Math.max(startChapter, stored.furthest));
    setFurthest(furthestRef.current);
    setCompleted(stored.completed);
    if (stored.chapter > 0) {
      setChapterIndex(startChapter);
      setMs(SIGNAL_CHAPTERS[startChapter].startMs);
    }
    setLoaded(true);
  }, []);

  // Advance the simulated clock while playing (22 seconds, illustrative only).
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setMs((previous) => Math.min(SIGNAL_TOTAL_MS, previous + 80));
    }, 80);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (ms >= SIGNAL_TOTAL_MS) {
      setPlaying(false);
      setCompleted(true);
    }
  }, [ms]);

  // Keep the active chapter in step with the timeline position.
  useEffect(() => {
    const next = chapterIndexForMs(ms);
    // A scrub exactly to the end keeps Reply visible rather than jumping past it.
    const bounded = ms >= SIGNAL_TOTAL_MS ? SIGNAL_CHAPTERS.length - 1 : next;
    setChapterIndex((previous) => (previous === bounded ? previous : bounded));
  }, [ms]);

  useEffect(() => {
    if (!loaded) return;
    furthestRef.current = Math.max(furthestRef.current, chapterIndex);
    setFurthest((previous) => (previous === furthestRef.current ? previous : furthestRef.current));
    writeSignalProgress({ chapter: chapterIndex, furthest: furthestRef.current, completed });
  }, [loaded, chapterIndex, completed]);

  const jumpToChapter = useCallback((index: number, keepPlaying = false) => {
    const bounded = Math.min(SIGNAL_CHAPTERS.length - 1, Math.max(0, index));
    if (!keepPlaying) setPlaying(false);
    setChapterIndex(bounded);
    setMs(SIGNAL_CHAPTERS[bounded].startMs);
    if (bounded < SIGNAL_CHAPTERS.length - 1) setCompleted(false);
  }, []);

  const seek = useCallback((value: number) => {
    setPlaying(false);
    setMs(Math.min(SIGNAL_TOTAL_MS, Math.max(0, value)));
  }, []);

  const handlePlay = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (prefersReducedMotion()) {
      // Calm mode: step one chapter at a time instead of animating continuously.
      if (ms >= SIGNAL_TOTAL_MS) {
        setCompleted(false);
        jumpToChapter(0);
        return;
      }
      const current = chapterIndexForMs(ms);
      if (current >= SIGNAL_CHAPTERS.length - 1) {
        setMs(SIGNAL_TOTAL_MS);
        return;
      }
      setMs(SIGNAL_CHAPTERS[current + 1].startMs);
      setChapterIndex(current + 1);
      return;
    }
    if (ms >= SIGNAL_TOTAL_MS) {
      setCompleted(false);
      setMs(0);
      setChapterIndex(0);
    }
    setPlaying(true);
  }, [jumpToChapter, ms, playing]);

  const handleStep = useCallback(
    (direction: 1 | -1) => {
      setPlaying(false);
      const current = ms >= SIGNAL_TOTAL_MS ? SIGNAL_CHAPTERS.length - 1 : chapterIndexForMs(ms);
      const next = Math.min(SIGNAL_CHAPTERS.length - 1, Math.max(0, current + direction));
      setChapterIndex(next);
      setMs(SIGNAL_CHAPTERS[next].startMs);
    },
    [ms],
  );

  const restart = useCallback(() => {
    setPlaying(false);
    setCompleted(false);
    jumpToChapter(0);
  }, [jumpToChapter]);

  const progressPercent = useMemo(
    () => Math.round((Math.min(SIGNAL_TOTAL_MS, ms) / SIGNAL_TOTAL_MS) * 100),
    [ms],
  );

  const endReached = ms >= SIGNAL_TOTAL_MS;
  const statusLabel = sceneFailed
    ? "Schematic mode"
    : endReached || completed
      ? "Signal received · simulated"
      : playing
        ? "Routing · simulated"
        : "Signal room · simulated";

  return (
    <div className="signal-room">
      <div className="signal-layout">
        <Reveal className="signal-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">03</span> THE SIGNAL ROOM · ILLUSTRATIVE SIMULATION
          </p>
          <h1 id="signal-title">
            One thought, <em>end to end.</em>
          </h1>
          <p className="signal-lede">
            Follow a single simulated keypress across the concept board — from the rear edge,
            through the processor, memory and storage, and back out into the world. Five small
            chapters, twenty-two illustrative seconds, nothing measured.
          </p>

          <ol className="signal-chapters" aria-label="Signal chapters">
            {SIGNAL_CHAPTERS.map((item, index) => {
              const active = index === chapterIndex;
              const visited = index <= furthest;
              return (
                <li key={item.id} className={`${active ? "is-active" : ""} ${visited ? "is-visited" : ""}`.trim()}>
                  <button
                    type="button"
                    className="signal-chapter-btn"
                    aria-current={active ? "step" : undefined}
                    onClick={() => jumpToChapter(index)}
                  >
                    <span className="signal-chapter-index">{item.index}</span>
                    <span className="signal-chapter-copy">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                    <time className="signal-chapter-time">{item.timeLabel}</time>
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="signal-fine">
            Simulated passage only — copper → signal-lime marks the illustrative path. No hardware
            is measured or monitored.
          </p>
        </Reveal>

        <Reveal delay={110} className="signal-stage-col">
          <div className="signal-stage-shell">
            <div className="signal-stage-topbar">
              <span className="stage-status">
                <span className={`status-dot ${playing ? "is-running" : ""}`} aria-hidden="true" />
                {statusLabel}
              </span>
              <span className="signal-stage-chapter">
                CHAPTER {chapter.index} / {String(SIGNAL_CHAPTERS.length).padStart(2, "0")} ·{" "}
                <strong>{chapter.title}</strong>
              </span>
              <span className="signal-stage-tag">SIMULATED · 22 SEC</span>
            </div>

            <div className="signal-stage" ref={stageRef}>
              <span className="draft-corner draft-corner-tl" aria-hidden="true" />
              <span className="draft-corner draft-corner-tr" aria-hidden="true" />
              <span className="draft-corner draft-corner-bl" aria-hidden="true" />
              <span className="draft-corner draft-corner-br" aria-hidden="true" />

              {sceneFailed ? (
                <SignalFallback chapter={chapter} />
              ) : (
                <SignalBoundary onFail={() => setSceneFailed(true)}>
                  <SignalScene
                    focus={chapter.focus}
                    chapterIndex={chapterIndex}
                    reducedMotion={prefersReducedMotion()}
                    onContextLost={() => setSceneFailed(true)}
                  />
                </SignalBoundary>
              )}

              <div className="signal-now">
                <span className="signal-now-marker" aria-hidden="true">
                  {chapter.index}
                </span>
                <div>
                  <p className="mono-label">NOW ROUTING · {chapter.marker}</p>
                  <p className="signal-caption" aria-live="polite" aria-atomic="true">
                    {chapter.caption}
                  </p>
                  <p className="signal-path">{chapter.path}</p>
                </div>
              </div>
            </div>

            <div className="signal-timeline">
              <div className="signal-transport">
                <button
                  type="button"
                  className="signal-play"
                  onClick={handlePlay}
                  aria-label={playing ? "Pause simulated signal" : "Play simulated signal"}
                >
                  {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className="signal-step-btn"
                  onClick={() => handleStep(-1)}
                  disabled={ms <= 0 && chapterIndex === 0}
                  aria-label="Previous chapter"
                >
                  <SkipBack size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="signal-step-btn"
                  onClick={() => handleStep(1)}
                  disabled={endReached && chapterIndex === SIGNAL_CHAPTERS.length - 1}
                  aria-label="Next chapter"
                >
                  <SkipForward size={14} aria-hidden="true" />
                </button>
              </div>

              <div className="signal-track">
                <div className="signal-track-marks" aria-hidden="true">
                  {SIGNAL_CHAPTERS.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      tabIndex={-1}
                      className={`signal-track-dot ${index === chapterIndex ? "is-active" : ""} ${index <= furthest ? "is-visited" : ""}`.trim()}
                      style={{ left: `${(item.startMs / SIGNAL_TOTAL_MS) * 100}%` }}
                      onClick={() => jumpToChapter(index)}
                    >
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
                <div
                  className="signal-range-wrap"
                  style={{ ["--signal-progress" as string]: `${progressPercent}%` }}
                >
                  <input
                    type="range"
                    className="signal-range"
                    min={0}
                    max={SIGNAL_TOTAL_MS}
                    step={100}
                    value={Math.min(SIGNAL_TOTAL_MS, ms)}
                    onChange={(event) => seek(Number(event.target.value))}
                    aria-label="Signal timeline"
                    aria-valuetext={`${formatSignalMs(ms)} — chapter ${chapter.index}, ${chapter.title}`}
                  />
                </div>
                <div className="signal-track-labels" aria-hidden="true">
                  {SIGNAL_CHAPTERS.map((item, index) => (
                    <span key={item.id} className={index === chapterIndex ? "is-active" : ""}>
                      {item.timeLabel}
                    </span>
                  ))}
                </div>
              </div>

              <div className="signal-readout">
                <span className="signal-time">
                  {formatSignalMs(ms)} <i>/</i> 00:22
                </span>
                <span className="signal-mode">
                  {completed || endReached ? "COMPLETE" : playing ? "RUNNING" : "PAUSED"} · SIMULATED
                </span>
                <button type="button" className="signal-prevchap" onClick={() => jumpToChapter(chapterIndex - 1)} disabled={chapterIndex === 0}>
                  <ChevronLeft size={13} aria-hidden="true" /> Prev
                </button>
                <button
                  type="button"
                  className="signal-nextchap"
                  onClick={() => jumpToChapter(chapterIndex + 1)}
                  disabled={chapterIndex === SIGNAL_CHAPTERS.length - 1}
                >
                  Next <ChevronRight size={13} aria-hidden="true" />
                </button>
                {(completed || endReached) && (
                  <button type="button" className="signal-restart" onClick={restart}>
                    <RotateCcw size={12} aria-hidden="true" /> Replay
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="signal-result" role="status" aria-live="polite">
            {completed || endReached ? (
              <p className="signal-result-ok">
                <span aria-hidden="true">✦</span> Signal received — the machine replied. The path
                is illustrative; the curiosity is not.
              </p>
            ) : (
              <p className="signal-result-hint">
                Press play, scrub the timeline, or step chapter by chapter. Your place is saved in
                this browser only.
              </p>
            )}
          </div>
        </Reveal>
      </div>

      <Reveal className="signal-next">
        <ChapterNext
          index="04"
          title="The Overlord's Calibration"
          href="/overlord"
          blurb="Three instruments, one wax seal, and a printable certificate for the Schema Overlord."
        />
      </Reveal>
    </div>
  );
}
