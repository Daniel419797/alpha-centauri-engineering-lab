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
  issuer: "Alpha Centauri · Engineering Division",
  serial: "AC / 2026",
  kicker: "Certificate of Schematic Excellence",
  title: "Schema Overlord",
  name: "Jeffrey Agadia",
  description:
    "For taking things apart to see how they work, and putting them back a little better. For a curious mind and a generous heart. Keeper of this machine, its signals and its secrets. Christmas Day, 2026.",
  charms: "Curiosity · rigour · wonder",
  signature: "Daniel",
  signatureNote: "Daniel · Christmas 2026",
  number: CERTIFICATE_ID,
} as const;
