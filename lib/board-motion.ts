/**
 * Shared, framework-free state for the persistent board's motion.
 *
 * The workshop orchestrator writes scroll progress into this store from its
 * passive scroll handler, and the WebGL scene subscribes to apply the yaw
 * rotation and request a single rendered frame. Nothing here touches React
 * state or causes a component render per frame.
 *
 * Angles are clockwise degrees around the board's vertical axis, where 0 and
 * 360 are upright. The intro spin contributes 0 -> 360 once on load, and the
 * scroll journey adds 0 -> 360 again on top of it, so the docked board always
 * rests upright at a whole revolution.
 */

export type IntroState = "idle" | "running" | "done" | "skipped";

export type BoardMotionState = {
  scrollTurn: number;
  introDegrees: number;
  introState: IntroState;
  reducedMotion: boolean;
};

export const INTRO_DURATION_MS = 1200;

const listeners = new Set<() => void>();

let state: BoardMotionState = {
  scrollTurn: 0,
  introDegrees: 0,
  introState: "idle",
  reducedMotion: false,
};

let introStartedAt = 0;

function emit() {
  for (const listener of Array.from(listeners)) listener();
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Advances the intro spin to `now` while keeping it in step with the scroll
 * turn. If the visitor reaches the dock before the timed intro finishes, the
 * intro completes alongside the scroll instead of snapping at the dock.
 */
function withIntroProgress(current: BoardMotionState, now: number): BoardMotionState {
  if (current.introState !== "running") return current;
  const elapsed = (now - introStartedAt) / INTRO_DURATION_MS;
  const t = Math.min(1, Math.max(0, elapsed, current.scrollTurn));
  if (t >= 1) {
    return { ...current, introState: "done", introDegrees: 360 };
  }
  const degrees = 360 * easeOutCubic(t);
  if (Math.abs(degrees - current.introDegrees) < 0.01) return current;
  return { ...current, introDegrees: degrees };
}

export const boardMotion = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getState(): BoardMotionState {
    return state;
  },

  /** Total clockwise yaw in degrees (intro + scroll), ready to negate for three.js +Y. */
  getYawDegrees(): number {
    return state.introDegrees + state.scrollTurn * 360;
  },

  /** The scroll-driven portion of the turn in degrees, 0 -> 360. */
  getScrollDegrees(): number {
    return state.scrollTurn * 360;
  },

  reset() {
    introStartedAt = 0;
    state = { scrollTurn: 0, introDegrees: 0, introState: "idle", reducedMotion: false };
    emit();
  },

  setReducedMotion(value: boolean) {
    if (state.reducedMotion === value) return;
    if (value && state.introState === "running") {
      state = { ...state, reducedMotion: true, introState: "skipped", introDegrees: 0 };
    } else {
      state = { ...state, reducedMotion: value };
    }
    emit();
  },

  setScrollTurn(value: number) {
    const next = clamp01(value);
    if (Math.abs(next - state.scrollTurn) < 0.00004) return;
    state = withIntroProgress({ ...state, scrollTurn: next }, performance.now());
    emit();
  },

  /** Advances a running intro spin to the given clock time without touching React. */
  tickIntro(now = performance.now()) {
    if (state.introState !== "running") return;
    const next = withIntroProgress(state, now);
    if (next === state) return;
    state = next;
    emit();
  },

  /** Claims the one allowed intro spin. Returns false if it is not available. */
  startIntro(now = performance.now()): boolean {
    if (state.introState !== "idle") return false;
    if (state.reducedMotion || state.scrollTurn > 0.001) {
      state = { ...state, introState: "skipped" };
      emit();
      return false;
    }
    introStartedAt = now;
    state = { ...state, introState: "running", introDegrees: 0 };
    emit();
    return true;
  },

  finishIntro() {
    if (state.introState !== "running") return;
    state = { ...state, introState: "done", introDegrees: 360 };
    emit();
  },

  /** Cancels or pre-empts the intro so no later frame can start it. */
  skipIntro() {
    if (state.introState === "done" || state.introState === "skipped") return;
    introStartedAt = 0;
    state = { ...state, introState: "skipped", introDegrees: 0 };
    emit();
  },
};
