"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { boardMotion } from "@/lib/board-motion";
import { subscribeToHandoff } from "@/lib/gift-events";
import { ChapterRail } from "./chapter-rail";
import { HARDWARE, WORKLOAD_DURATION_MS, type HardwareId } from "./hardware-data";
import { Hero } from "./hero";
import { MachineSection } from "./machine-section";
import type { MachineSceneProps, MachineView } from "./machine-scene";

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

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/** Document-space vertical layout offset, ignoring reveal transforms on ancestors. */
function documentOffsetTop(element: HTMLElement) {
  let top = 0;
  let current: HTMLElement | null = element;
  while (current) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
}

type LayoutRect = { left: number; top: number; width: number; height: number };

type JourneyLayout = {
  vw: number;
  vh: number;
  journeyDocTop: number;
  journeyLeft: number;
  slot: LayoutRect;
  anchor: LayoutRect;
};

/**
 * Homepage workshop orchestrator. Owns every piece of workbench state and renders
 * the one persistent 3D board that starts as the hero stage, descends with scroll
 * and docks into the transparent workbench slot. Scroll progress is written as a
 * CSS custom property, transforms and a shared motion signal directly to the DOM;
 * layout is measured only when geometry changes, never inside the scroll handler.
 */
export function WorkshopExperience({ children }: { children?: ReactNode }) {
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
  const [docked, setDocked] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const journeyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const runButtonRef = useRef<HTMLButtonElement>(null);
  const tourStartRef = useRef<HTMLButtonElement>(null);
  const wasRunningRef = useRef(false);
  const tourActiveRef = useRef(false);
  const receivingTimer = useRef<number | null>(null);
  const baseRef = useRef({ w: 0, h: 0 });

  const lastStep = HARDWARE.length - 1;

  // Reset the shared board motion signal when this experience unmounts so a
  // later visit gets its own single intro spin.
  useEffect(() => {
    return () => {
      boardMotion.reset();
    };
  }, []);

  // Expose the board's yaw state as data attributes without React re-renders.
  useEffect(() => {
    const root = journeyRef.current;
    if (!root) return;
    const update = () => {
      const state = boardMotion.getState();
      const total = boardMotion.getYawDegrees();
      const mod = ((total % 360) + 360) % 360;
      const normalized = mod < 0.005 || mod > 359.995 ? 0 : mod;
      root.dataset.yaw = total.toFixed(2);
      root.dataset.yawMod = normalized.toFixed(2);
      root.dataset.scrollYaw = boardMotion.getScrollDegrees().toFixed(2);
      root.dataset.introState = state.introState;
    };
    update();
    return boardMotion.subscribe(update);
  }, []);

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

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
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

  // Scroll journey: cache the hero anchor, workbench slot and sticky stage geometry,
  // then interpolate the single persistent canvas between them using only scrollY
  // until the next resize, font load or layout transition.
  useEffect(() => {
    const root = journeyRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    let frame = 0;
    let refreshFrame = 0;
    let disposed = false;
    let lastDocked = false;
    const timers: number[] = [];
    const rail = document.querySelector<HTMLElement>(".chapter-rail");
    let layout: JourneyLayout | null = null;

    const writeProgress = (value: number) => {
      const text = value.toFixed(4);
      root.style.setProperty("--journey", text);
      rail?.style.setProperty("--journey", text);
    };

    const applyScroll = () => {
      if (disposed || !layout) return;
      const scrollY = window.scrollY;
      const slotTop = layout.slot.top - scrollY;
      let raw: number;
      if (reducedMotion) {
        raw = slotTop <= layout.vh * 0.55 ? 1 : 0;
      } else {
        raw = clamp01((0.92 * layout.vh - slotTop) / ((0.92 - 0.45) * layout.vh));
      }
      const eased = reducedMotion ? raw : raw * raw * (3 - 2 * raw);
      writeProgress(eased);

      const nextDocked = raw >= 1;
      if (nextDocked !== lastDocked) {
        lastDocked = nextDocked;
        setDocked(nextDocked);
      }

      boardMotion.setReducedMotion(reducedMotion);
      if (nextDocked) {
        const intro = boardMotion.getState().introState;
        if (intro === "idle") boardMotion.skipIntro();
      }
      if (reducedMotion || sceneFailed) boardMotion.skipIntro();

      let turn: number;
      if (reducedMotion || sceneFailed) {
        turn = raw;
      } else {
        // Anchor the scroll-driven revolution to the exact scroll position where
        // the journey reaches its docked state (raw === 1), with no dead zone
        // before it starts and no extra turn after docking.
        const dockScrollY = Math.max(1, layout.slot.top - 0.45 * layout.vh);
        turn = clamp01(scrollY / dockScrollY);
      }
      // Moving to turn === 1 also completes any still-running intro in the
      // same state update, so the docked board lands upright without a snap.
      boardMotion.setScrollTurn(turn);

      const canvas = canvasRef.current;
      const baseW = baseRef.current.w;
      const baseH = baseRef.current.h;
      if (!canvas || baseW < 1 || baseH < 1) return;

      const slotCx = layout.slot.left + layout.slot.width / 2;
      const slotCy = layout.slot.top + layout.slot.height / 2 - scrollY;
      const anchorCx = layout.anchor.left + layout.anchor.width / 2;
      const anchorCy = layout.anchor.top + layout.anchor.height / 2 - scrollY;
      const cover =
        Math.max(layout.anchor.width / baseW, layout.anchor.height / baseH) * 1.06;
      const cx = anchorCx + (slotCx - anchorCx) * eased;
      const cy = anchorCy + (slotCy - anchorCy) * eased;
      const scale = cover + (1 - cover) * eased;
      const stageTop = Math.max(0, layout.journeyDocTop - scrollY);
      const tx = cx - layout.journeyLeft - (baseW * scale) / 2;
      const ty = cy - stageTop - (baseH * scale) / 2;

      canvas.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const refreshLayout = () => {
      if (disposed) return;
      const slotEl = root.querySelector<HTMLElement>(".workbench-stage");
      const anchorEl = root.querySelector<HTMLElement>(".hero-tease-frame");
      if (!slotEl || !anchorEl) return;

      const scrollY = window.scrollY;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const journeyRect = root.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      const anchorRect = anchorEl.getBoundingClientRect();

      const w = Math.max(1, Math.round(slotRect.width));
      const h = Math.max(1, Math.round(slotRect.height));
      if (w !== baseRef.current.w || h !== baseRef.current.h) {
        baseRef.current = { w, h };
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
        }
      }

      layout = {
        vw,
        vh,
        journeyDocTop: journeyRect.top + scrollY,
        journeyLeft: journeyRect.left,
        slot: {
          left: slotRect.left,
          top: documentOffsetTop(slotEl),
          width: slotRect.width,
          height: slotRect.height,
        },
        anchor: {
          left: anchorRect.left,
          top: anchorRect.top + scrollY,
          width: anchorRect.width,
          height: anchorRect.height,
        },
      };
      applyScroll();
    };

    const schedule = () => {
      if (frame || disposed) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        applyScroll();
      });
    };

    const scheduleRefresh = () => {
      if (refreshFrame || disposed) return;
      refreshFrame = window.requestAnimationFrame(() => {
        refreshFrame = 0;
        refreshLayout();
      });
    };

    refreshLayout();
    scheduleRefresh();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", scheduleRefresh);
    window.addEventListener("orientationchange", scheduleRefresh);
    window.addEventListener("load", scheduleRefresh);
    root.addEventListener("transitionend", scheduleRefresh, true);
    root.addEventListener("animationend", scheduleRefresh, true);

    const observers: ResizeObserver[] = [];
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(scheduleRefresh);
      root
        .querySelectorAll<HTMLElement>(
          ".hero-tease-frame, .workbench-stage, .journey-stage",
        )
        .forEach((node) => observer.observe(node));
      observers.push(observer);
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(scheduleRefresh);
    }
    // Layout settles after first paint and after web fonts swap in.
    timers.push(
      window.setTimeout(scheduleRefresh, 120),
      window.setTimeout(scheduleRefresh, 600),
      window.setTimeout(scheduleRefresh, 1400),
    );

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      timers.forEach((timer) => window.clearTimeout(timer));
      observers.forEach((observer) => observer.disconnect());
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", scheduleRefresh);
      window.removeEventListener("orientationchange", scheduleRefresh);
      window.removeEventListener("load", scheduleRefresh);
      root.removeEventListener("transitionend", scheduleRefresh, true);
      root.removeEventListener("animationend", scheduleRefresh, true);
    };
  }, [reducedMotion, sceneFailed]);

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

  const runWorkload = useCallback(() => {
    if (running) return;
    setRunId((id) => id + 1);
    setRunning(true);
  }, [running]);

  const statusText = sceneFailed ? "Schematic view" : running ? "Simulated workload" : "Ready";

  return (
    <>
      <div
        className="journey"
        ref={journeyRef}
        data-docked={docked ? "true" : "false"}
        data-fallback={sceneFailed ? "true" : "false"}
        data-yaw="0.00"
        data-yaw-mod="0.00"
        data-scroll-yaw="0.00"
        data-intro-state="idle"
      >
        <div className="journey-stage" ref={stageRef}>
          <div className="journey-atmos" aria-hidden="true">
            <span className="journey-orbit journey-orbit-a" />
            <span className="journey-orbit journey-orbit-b" />
            <span className="journey-orbit journey-orbit-c" />
            <span className="journey-glow" />
          </div>
          {!sceneFailed && (
            <div
              className="stage-canvas"
              ref={canvasRef}
              role="group"
              aria-label="Interactive 3D model of the concept motherboard and showcase tower"
            >
              <SceneBoundary onFail={handleBoundaryFail}>
                <MachineScene
                  active={active}
                  focusId={focusId}
                  focusNonce={focusNonce}
                  view={view}
                  running={running}
                  dimNonActive={tourActive}
                  preview={!docked}
                  onSelect={selectPart}
                  onContextLost={handleContextLost}
                />
              </SceneBoundary>
            </div>
          )}
        </div>

        <div className="journey-flow">
          <Hero sceneFailed={sceneFailed} statusText={statusText} />
          <MachineSection
            active={active}
            view={view}
            running={running}
            sceneFailed={sceneFailed}
            tourActive={tourActive}
            tourStep={tourStep}
            receiving={receiving}
            runId={runId}
            runButtonRef={runButtonRef}
            tourStartRef={tourStartRef}
            onSelectPart={selectPart}
            onRunWorkload={runWorkload}
            onStartTour={startTour}
            onPrevTour={prevTourStep}
            onNextTour={nextTourStep}
            onFinishTour={finishTour}
          />
        </div>
      </div>

      {children}

      <ChapterRail
        view={view}
        onViewChange={changeView}
        onResetView={resetView}
        resetDisabled={sceneFailed}
      />
    </>
  );
}
