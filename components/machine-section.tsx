"use client";

import dynamic from "next/dynamic";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Layers,
  LoaderCircle,
  MonitorOff,
  MousePointer2,
  PcCase,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { subscribeToHandoff } from "@/lib/gift-events";
import {
  HARDWARE,
  HARDWARE_BY_ID,
  IDLE_LOAD,
  IDLE_MEMORY,
  RUNNING_LOAD,
  RUNNING_MEMORY,
  WORKLOAD_DURATION_MS,
  type HardwareId,
} from "./hardware-data";
import type { MachineSceneProps, MachineView } from "./machine-scene";
import { Reveal } from "./reveal";

const MachineScene = dynamic<MachineSceneProps>(() => import("./machine-scene"), {
  ssr: false,
  loading: () => <SceneLoader />,
});

function SceneLoader() {
  return (
    <div className="scene-loader" role="status">
      <span className="scene-loader-ring" aria-hidden="true" />
      <span>Loading the board…</span>
    </div>
  );
}

class SceneBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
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

function FallbackSchematic({
  active,
  running,
  onSelect,
}: {
  active: HardwareId;
  running: boolean;
  onSelect: (id: HardwareId) => void;
}) {
  return (
    <div className="fallback-schematic" data-testid="machine-fallback">
      <p className="fallback-note">
        <MonitorOff size={13} aria-hidden="true" />
        3D isn&apos;t available here, so here&apos;s the flat diagram
      </p>
      <div
        className={`fallback-board ${running ? "is-running" : ""}`}
        role="group"
        aria-label="2D schematic of the concept motherboard. Choose a component."
      >
        <span className="fallback-alpha" aria-hidden="true">
          α
        </span>
        <span className="fallback-board-tag" aria-hidden="true">
          Alpha Centauri · AC-01
        </span>
        {HARDWARE.map((part) => (
          <button
            key={part.id}
            type="button"
            className={`fallback-hotspot ${active === part.id ? "is-active" : ""}`}
            style={{ left: `${part.hotspot.x}%`, top: `${part.hotspot.y}%` }}
            aria-pressed={active === part.id}
            aria-label={`${part.index} ${part.name}: ${part.role}`}
            onClick={() => onSelect(part.id)}
          >
            <span className="fallback-hotspot-index">{part.index}</span>
            <span className="fallback-hotspot-short">{part.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function polar(cx: number, cy: number, radius: number, angleDeg: number) {
  const radians = (angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.sin(radians), y: cy - radius * Math.cos(radians) };
}

function arcPath(cx: number, cy: number, radius: number, fromDeg: number, toDeg: number) {
  const start = polar(cx, cy, radius, fromDeg);
  const end = polar(cx, cy, radius, toDeg);
  const largeArc = Math.abs(toDeg - fromDeg) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const GAUGE_TICKS = Array.from({ length: 13 }, (_, index) => -120 + index * 20);

/** A printed dial on paper: readable, honest about being a readout, not a brass prop. */
function Gauge({
  label,
  value,
  tone,
  active,
  caption,
}: {
  label: string;
  value: number;
  tone: "cobalt" | "yellow";
  active: boolean;
  caption: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const valueAngle = -120 + (clamped / 100) * 240;
  const needleTip = polar(60, 60, 36, valueAngle);
  const needleTail = polar(60, 60, 9, valueAngle + 180);
  return (
    <div className={`workload-meter gauge gauge-${tone} ${active ? "is-active" : ""}`}>
      <div
        className="gauge-face"
        role="meter"
        aria-label={`Illustrative ${label.toLowerCase()}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value} percent, simulated`}
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="56" className="gauge-rim" />
          <circle cx="60" cy="60" r="50" className="gauge-well" />
          <path
            d={arcPath(60, 60, 43, -120, 120)}
            fill="none"
            className="gauge-track"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            className="gauge-arc"
            d={arcPath(60, 60, 43, -120, Math.max(-119.5, valueAngle))}
            fill="none"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {GAUGE_TICKS.map((angle, index) => {
            const major = index % 2 === 0;
            const outer = polar(60, 60, major ? 34 : 35, angle);
            const inner = polar(60, 60, major ? 27 : 30.5, angle);
            return (
              <line
                key={angle}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                className={major ? "gauge-tick is-major" : "gauge-tick"}
                strokeWidth={major ? 1.5 : 1}
              />
            );
          })}
          <line
            x1={needleTail.x}
            y1={needleTail.y}
            x2={needleTip.x}
            y2={needleTip.y}
            className="gauge-needle"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="60" cy="60" r="6" className="gauge-hub" />
          <circle cx="60" cy="60" r="2" className="gauge-hub-pin" />
          <text x="60" y="31" textAnchor="middle" className="gauge-label-svg">
            {tone === "cobalt" ? "Load" : "Memory"}
          </text>
        </svg>
        <span className="gauge-value" aria-hidden="true">
          {value}
          <small>%</small>
        </span>
      </div>
      <div className="gauge-label">
        <span>{label}</span>
        <small>{caption}</small>
      </div>
    </div>
  );
}

export function MachineSection() {
  const [active, setActive] = useState<HardwareId>("cpu");
  const [focusId, setFocusId] = useState<HardwareId | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);
  const [view, setView] = useState<MachineView>("assembled");
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [receiving, setReceiving] = useState(false);
  const runButtonRef = useRef<HTMLButtonElement>(null);
  const tourStartRef = useRef<HTMLButtonElement>(null);
  const wasRunningRef = useRef(false);
  const tourActiveRef = useRef(false);
  const receivingTimer = useRef<number | null>(null);

  const part = HARDWARE_BY_ID[active];
  const lastStep = HARDWARE.length - 1;

  // Probe for WebGL up front so devices without 3D still get the working schematic.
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

  // Hero handoff: briefly wake the stage with a sweep when arriving from the hero.
  useEffect(() => {
    const unsubscribe = subscribeToHandoff(() => {
      setReceiving(true);
      if (receivingTimer.current) window.clearTimeout(receivingTimer.current);
      receivingTimer.current = window.setTimeout(() => setReceiving(false), 1800);
    });
    return () => {
      unsubscribe();
      if (receivingTimer.current) window.clearTimeout(receivingTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    wasRunningRef.current = true;
    const timeout = window.setTimeout(() => setRunning(false), WORKLOAD_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [running, runId]);

  // Once the run finishes (and the button is re-enabled), hand focus back.
  useEffect(() => {
    if (running || !wasRunningRef.current) return;
    wasRunningRef.current = false;
    runButtonRef.current?.focus({ preventScroll: true });
  }, [running]);

  const selectPart = useCallback((id: HardwareId) => {
    setActive(id);
    setFocusId(id);
    setFocusNonce((nonce) => nonce + 1);
    if (tourActiveRef.current) {
      const step = HARDWARE.findIndex((item) => item.id === id);
      if (step >= 0) setTourStep(step);
    }
  }, []);

  const resetView = useCallback(() => {
    setFocusId(null);
    setFocusNonce((nonce) => nonce + 1);
  }, []);

  const changeView = useCallback((next: MachineView) => {
    setView(next);
    setFocusId(null);
    setFocusNonce((nonce) => nonce + 1);
  }, []);

  const handleContextLost = useCallback(() => setSceneFailed(true), []);
  const handleBoundaryFail = useCallback(() => setSceneFailed(true), []);

  const startTour = useCallback(() => {
    tourActiveRef.current = true;
    setTourActive(true);
    setTourStep(0);
    selectPart(HARDWARE[0].id);
  }, [selectPart]);

  const goToTourStep = useCallback(
    (step: number) => {
      const bounded = Math.min(lastStep, Math.max(0, step));
      setTourStep(bounded);
      selectPart(HARDWARE[bounded].id);
    },
    [lastStep, selectPart],
  );

  const finishTour = useCallback(() => {
    tourActiveRef.current = false;
    setTourActive(false);
    window.requestAnimationFrame(() => tourStartRef.current?.focus({ preventScroll: true }));
  }, []);

  const nextTourStep = useCallback(() => {
    if (tourStep >= lastStep) {
      finishTour();
      return;
    }
    goToTourStep(tourStep + 1);
  }, [finishTour, goToTourStep, lastStep, tourStep]);

  const prevTourStep = useCallback(() => goToTourStep(tourStep - 1), [goToTourStep, tourStep]);

  function runWorkload() {
    if (running) return;
    setRunId((id) => id + 1);
    setRunning(true);
  }

  const load = running ? RUNNING_LOAD : IDLE_LOAD;
  const memory = running ? RUNNING_MEMORY : IDLE_MEMORY;

  return (
    <section
      className="machine-section"
      id="machine"
      data-chapter="machine"
      aria-labelledby="machine-title"
      tabIndex={-1}
    >
      <div className="machine-inner">
        <Reveal>
          <div className="section-head">
            <div className="section-head-copy">
              <p className="eyebrow">
                <span className="eyebrow-index">02</span> The machine
              </p>
              <h2 id="machine-title">
                Take it <em>apart.</em>
              </h2>
            </div>
            <p className="section-lede">
              A concept motherboard, drawn in code and lit in your browser, made for you to turn
              over, pull apart and explore. Read up on any of its six parts, drop the whole board
              into the showcase tower, or run the simulated workload and watch the signals travel.
            </p>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="workbench">
            <div className={`workbench-stage ${receiving ? "is-receiving" : ""}`}>
              <div className="stage-topbar">
                <div className="stage-status">
                  <span
                    className={`status-dot ${running ? "is-running" : ""}`}
                    aria-hidden="true"
                  />
                  <span>
                    {sceneFailed
                      ? "Schematic view"
                      : running
                        ? "Simulated workload"
                        : "Ready"}
                  </span>
                </div>
                <div className="stage-tools">
                  <div className="segmented" role="group" aria-label="Machine view">
                    <button
                      type="button"
                      aria-pressed={view === "assembled"}
                      onClick={() => changeView("assembled")}
                    >
                      <Box size={13} aria-hidden="true" />
                      Assembled
                    </button>
                    <button
                      type="button"
                      aria-pressed={view === "exploded"}
                      onClick={() => changeView("exploded")}
                    >
                      <Layers size={13} aria-hidden="true" />
                      Exploded
                    </button>
                    <button
                      type="button"
                      aria-pressed={view === "tower"}
                      onClick={() => changeView("tower")}
                    >
                      <PcCase size={13} aria-hidden="true" />
                      Full build
                    </button>
                  </div>
                  <button
                    type="button"
                    className="stage-tool-btn"
                    onClick={resetView}
                    disabled={sceneFailed}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    Reset view
                  </button>
                </div>
              </div>

              <div
                className={`stage-canvas ${sceneFailed ? "is-fallback" : ""}`}
                role="group"
                aria-label="Interactive 3D model of the concept motherboard and showcase tower"
              >
                {sceneFailed ? (
                  <FallbackSchematic active={active} running={running} onSelect={selectPart} />
                ) : (
                  <SceneBoundary onFail={handleBoundaryFail}>
                    <MachineScene
                      active={active}
                      focusId={focusId}
                      focusNonce={focusNonce}
                      view={view}
                      running={running}
                      dimNonActive={tourActive}
                      onSelect={selectPart}
                      onContextLost={handleContextLost}
                    />
                  </SceneBoundary>
                )}
                <div className="plate-caption" aria-hidden="true">
                  <strong>{view === "tower" ? "AC-01 showcase build" : "AC-01 concept board"}</strong>
                  <span>
                    {view === "tower" ? "Full build" : view === "exploded" ? "Exploded view" : "Assembled"}{" "}
                    · {tourActive ? "Guided tour" : "Illustrative simulation"}
                  </span>
                </div>
              </div>

              <p className="stage-hint">
                <MousePointer2 size={12} aria-hidden="true" />
                Drag to turn <i aria-hidden="true" /> Pinch or Ctrl + scroll to zoom{" "}
                <i aria-hidden="true" /> Click a part or pick one below
              </p>
            </div>

            {tourActive && (
              <div className="tour-bar" role="group" aria-label="Guided workbench tour">
                <div className="tour-bar-copy">
                  <p className="mono-label">
                    Guided tour <span aria-hidden="true">·</span> stop {tourStep + 1} of{" "}
                    {HARDWARE.length}
                  </p>
                  <h3 className="tour-title">
                    {part.name} <span>: {part.role.toLowerCase()}</span>
                  </h3>
                  <p className="tour-text">{part.tour}</p>
                </div>
                <div className="tour-controls">
                  <button
                    type="button"
                    className="tour-btn"
                    onClick={prevTourStep}
                    disabled={tourStep === 0}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    Back
                  </button>
                  <button
                    type="button"
                    className="tour-btn tour-btn-primary"
                    onClick={nextTourStep}
                  >
                    {tourStep === lastStep ? "Finish tour" : "Next stop"}
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                  <button type="button" className="tour-btn tour-btn-quiet" onClick={finishTour}>
                    <X size={13} aria-hidden="true" />
                    Exit tour
                  </button>
                </div>
                <div className="tour-progress" aria-hidden="true">
                  {HARDWARE.map((item, index) => (
                    <span
                      key={item.id}
                      className={
                        index < tourStep ? "is-done" : index === tourStep ? "is-current" : ""
                      }
                    />
                  ))}
                </div>
                <p className="sr-only" role="status" aria-live="polite">
                  Tour stop {tourStep + 1} of {HARDWARE.length}: {part.name}. {part.tour}
                </p>
              </div>
            )}

            <div className="workbench-tools">
              <div className="part-chips-head">
                <p className="mono-label">Choose a part</p>
                {tourActive ? (
                  <span className="tour-running-pill">
                    <span className="status-dot" aria-hidden="true" />
                    Guided tour · {tourStep + 1} / {HARDWARE.length}
                  </span>
                ) : (
                  <button
                    ref={tourStartRef}
                    type="button"
                    className="tour-start-btn"
                    onClick={startTour}
                  >
                    <Footprints size={14} aria-hidden="true" />
                    Walk me through it
                  </button>
                )}
              </div>
              <div
                className={`part-chips ${tourActive ? "is-touring" : ""}`}
                role="group"
                aria-label="Inspect a component"
              >
                {HARDWARE.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`part-chip ${
                      tourActive && active === item.id ? "is-focused" : ""
                    }`}
                    aria-pressed={active === item.id}
                    onClick={() => selectPart(item.id)}
                  >
                    <span className="part-chip-top">
                      <span className="part-chip-index">{item.index}</span>
                      <span className="part-chip-short">{item.short}</span>
                    </span>
                    <span className="part-chip-name">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="workbench-lower">
              <article className="inspector-card" aria-labelledby="inspector-name">
                <div className="inspector-top">
                  <p className="mono-label">
                    Part {part.index} of {String(HARDWARE.length).padStart(2, "0")}
                  </p>
                  <p className="mono-label inspector-top-right">{part.short}</p>
                </div>
                <p className="inspector-role">{part.role}</p>
                <h3 id="inspector-name" className="inspector-name">
                  {part.name}
                </h3>
                <p className="inspector-model">{part.model}</p>
                <p className="inspector-summary">{part.summary}</p>
                <dl className="inspector-specs">
                  {part.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="inspector-signal">{part.signal}</p>
              </article>

              <aside
                className={`workload-card ${running ? "is-running" : ""}`}
                aria-labelledby="workload-title"
              >
                {running && (
                  <span
                    key={runId}
                    className="workload-timer"
                    style={{ animationDuration: `${WORKLOAD_DURATION_MS}ms` }}
                    aria-hidden="true"
                  />
                )}
                <div className="workload-head">
                  <div>
                    <p className="mono-label">Simulated workload</p>
                    <h3 id="workload-title" className="workload-title">
                      {running ? "Moving signals." : "Nothing running."}
                    </h3>
                  </div>
                  <button
                    ref={runButtonRef}
                    type="button"
                    className="run-btn"
                    onClick={runWorkload}
                    disabled={running}
                    aria-describedby="workload-fine"
                  >
                    {running ? (
                      <>
                        <LoaderCircle
                          size={15}
                          className="run-spinner"
                          aria-hidden="true"
                        />
                        Running…
                      </>
                    ) : (
                      <>
                        <Play size={14} aria-hidden="true" />
                        Run workload
                      </>
                    )}
                  </button>
                </div>

                <div className="workload-meters">
                  <Gauge
                    label="Processing load"
                    value={load}
                    tone="cobalt"
                    active={running}
                    caption="Simulated · 0-100"
                  />
                  <Gauge
                    label="Memory in use"
                    value={memory}
                    tone="yellow"
                    active={running}
                    caption="Simulated · 0-100"
                  />
                </div>

                <div className="workload-facts" aria-hidden="true">
                  <div>
                    <span>Data lanes</span>
                    <b className={running ? "is-hot" : ""}>
                      {running ? "Busy" : "Quiet"}
                    </b>
                  </div>
                  <div>
                    <span>Cooling fan</span>
                    <b className={running ? "is-hot" : ""}>
                      {running ? "Spinning up" : "Low idle"}
                    </b>
                  </div>
                  <div>
                    <span>Power rails</span>
                    <b className={running ? "is-hot" : ""}>
                      {running ? "Drawing more" : "Steady"}
                    </b>
                  </div>
                </div>

                <p className="workload-state" role="status" aria-live="polite">
                  {running
                    ? "Demo running. The lines on the board are lighting up."
                    : "Nothing running. Press Run workload to start the demo."}
                </p>
                <p id="workload-fine" className="fineprint">
                  Simulated values only. An illustration, not hardware telemetry.
                </p>
              </aside>
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              Selected component {part.index} of 06: {part.name}, {part.role}.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
