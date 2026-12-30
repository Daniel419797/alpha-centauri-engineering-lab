/**
 * Local-only progress for the observatory's small rituals.
 *
 * Everything lives in this browser's localStorage under a versioned prefix.
 * Nothing is sent anywhere. Every access is guarded so private modes or a
 * disabled storage API simply behave like a fresh visit.
 */

export const PROGRESS_EVENT = "alpha-centauri:progress";

export const PROGRESS_KEYS = {
  signal: "signal",
  calibration: "calibration",
  note: "note",
  proxima: "proxima",
} as const;

const PREFIX = "alpha-centauri:v2:";

export type SignalProgress = {
  /** Chapter index the visitor last stopped on (0-4). */
  chapter: number;
  /** Highest chapter index reached (0-4). */
  furthest: number;
  completed: boolean;
};

export type CalibrationProgress = {
  clock: boolean;
  fabric: boolean;
  schema: boolean;
  completed: boolean;
  completedAt?: string;
  certificateId?: string;
};

export type NoteProgress = {
  opened: boolean;
};

export type ProximaProgress = {
  visited: boolean;
};

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function storageKey(key: string): string {
  return `${PREFIX}${key}`;
}

export function readStored<T>(key: string, fallback: T): T {
  const store = getStorage();
  if (!store) return fallback;
  try {
    const raw = store.getItem(storageKey(key));
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function announce(key: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { key } }));
}

export function writeStored<T>(key: string, value: T): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(storageKey(key), JSON.stringify(value));
  } catch {
    // Storage can be full or blocked; progress is a convenience, never a gate.
  }
  announce(key);
}

export function removeStored(key: string): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.removeItem(storageKey(key));
  } catch {
    // Ignore; announcing still lets listeners refresh to their defaults.
  }
  announce(key);
}

/** Subscribe to local progress writes, including other tabs via `storage`. */
export function subscribeToProgress(handler: (key: string | null) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onLocal = (event: Event) => {
    const key = (event as CustomEvent<{ key?: string }>).detail?.key ?? null;
    handler(key);
  };
  const onStorage = (event: StorageEvent) => {
    if (!event.key || !event.key.startsWith(PREFIX)) return;
    handler(event.key.slice(PREFIX.length));
  };
  window.addEventListener(PROGRESS_EVENT, onLocal);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onLocal);
    window.removeEventListener("storage", onStorage);
  };
}

/* -------------------------------------------------------------------------- */
/* Typed helpers                                                              */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export const DEFAULT_SIGNAL_PROGRESS: SignalProgress = {
  chapter: 0,
  furthest: 0,
  completed: false,
};

export function readSignalProgress(): SignalProgress {
  const raw = readStored<unknown>(PROGRESS_KEYS.signal, null);
  if (!isRecord(raw)) return { ...DEFAULT_SIGNAL_PROGRESS };
  const chapter = Number.isInteger(raw.chapter) ? Math.min(4, Math.max(0, raw.chapter as number)) : 0;
  const furthest = Number.isInteger(raw.furthest)
    ? Math.min(4, Math.max(chapter, raw.furthest as number))
    : chapter;
  return { chapter, furthest, completed: raw.completed === true };
}

export function writeSignalProgress(progress: SignalProgress): void {
  writeStored(PROGRESS_KEYS.signal, progress);
}

export function clearSignalProgress(): void {
  removeStored(PROGRESS_KEYS.signal);
}

export const DEFAULT_CALIBRATION_PROGRESS: CalibrationProgress = {
  clock: false,
  fabric: false,
  schema: false,
  completed: false,
};

export function readCalibrationProgress(): CalibrationProgress {
  const raw = readStored<unknown>(PROGRESS_KEYS.calibration, null);
  if (!isRecord(raw)) return { ...DEFAULT_CALIBRATION_PROGRESS };
  const progress: CalibrationProgress = {
    clock: raw.clock === true,
    fabric: raw.fabric === true,
    schema: raw.schema === true,
    completed: raw.completed === true,
  };
  if (progress.clock && progress.fabric && progress.schema) progress.completed = true;
  if (typeof raw.completedAt === "string") progress.completedAt = raw.completedAt;
  if (typeof raw.certificateId === "string") progress.certificateId = raw.certificateId;
  return progress;
}

export function writeCalibrationProgress(progress: CalibrationProgress): void {
  writeStored(PROGRESS_KEYS.calibration, progress);
}

export function clearCalibrationProgress(): void {
  removeStored(PROGRESS_KEYS.calibration);
}

export function readNoteProgress(): NoteProgress {
  const raw = readStored<unknown>(PROGRESS_KEYS.note, null);
  return { opened: isRecord(raw) && raw.opened === true };
}

export function writeNoteProgress(opened: boolean): void {
  if (opened) {
    writeStored<NoteProgress>(PROGRESS_KEYS.note, { opened: true });
  } else {
    removeStored(PROGRESS_KEYS.note);
  }
}

export function readProximaProgress(): ProximaProgress {
  const raw = readStored<unknown>(PROGRESS_KEYS.proxima, null);
  return { visited: isRecord(raw) && raw.visited === true };
}

export function writeProximaProgress(): void {
  writeStored<ProximaProgress>(PROGRESS_KEYS.proxima, { visited: true });
}
