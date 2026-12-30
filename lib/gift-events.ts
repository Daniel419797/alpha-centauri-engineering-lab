export const OPEN_NOTE_EVENT = "alpha-centauri:open-note";
export const HANDOFF_EVENT = "alpha-centauri:handoff";

export function requestOpenNote(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_NOTE_EVENT));
}

export function subscribeToOpenNote(handler: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(OPEN_NOTE_EVENT, handler);
  return () => window.removeEventListener(OPEN_NOTE_EVENT, handler);
}

/** Hero → workbench cinematic handoff signal. */
export function requestHandoff(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(HANDOFF_EVENT));
}

export function subscribeToHandoff(handler: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(HANDOFF_EVENT, handler);
  return () => window.removeEventListener(HANDOFF_EVENT, handler);
}
