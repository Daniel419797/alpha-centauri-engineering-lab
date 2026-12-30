/** Constants for the Overlord's Calibration ritual and its certificate. */

export const CERTIFICATE_ID = "AC-2026-1225";

export const CLOCK_INSTRUMENT = {
  min: 40,
  max: 100,
  start: 58,
  target: 72,
  tolerance: 2,
  unit: "MHz",
  /** Sweep of the dial needle in degrees. */
  sweep: 270,
} as const;

export const FABRIC_INSTRUMENT = {
  min: 0,
  max: 100,
  start: 34,
  target: 50,
  tolerance: 3,
} as const;

export function isClockInTune(value: number): boolean {
  return Math.abs(value - CLOCK_INSTRUMENT.target) <= CLOCK_INSTRUMENT.tolerance;
}

export function isFabricBalanced(value: number): boolean {
  return Math.abs(value - FABRIC_INSTRUMENT.target) <= FABRIC_INSTRUMENT.tolerance;
}

export const CERTIFICATE_COPY = {
  issuer: "ALPHA CENTAURI · ENGINEERING DIVISION",
  serial: "AC / 2026",
  kicker: "CERTIFICATE OF SCHEMATIC EXCELLENCE",
  title: "Schema Overlord",
  name: "Jeffrey Agadia",
  description:
    "In recognition of a mind that takes things apart — and puts them back better. Appointed keeper of this machine, its signals, and its secrets on Christmas Day, 2026.",
  charms: "CURIOSITY · RIGOR · WONDER",
  signature: "Daniel",
  signatureNote: "DANIEL · ENGINEERING, WITH INTENT.",
  number: CERTIFICATE_ID,
} as const;
