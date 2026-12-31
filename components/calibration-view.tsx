"use client";

import { ArrowRight, Check, Lock, Printer, RotateCcw, Stamp } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CERTIFICATE_COPY,
  CERTIFICATE_ID,
  CLOCK_INSTRUMENT,
  FABRIC_INSTRUMENT,
  isClockInTune,
  isFabricBalanced,
} from "@/lib/calibration";
import { clearCalibrationProgress, readCalibrationProgress, writeCalibrationProgress } from "@/lib/progress";

const SEAL_HOLD_MS = 700;
const CLOCK_TICKS = 26;
const FABRIC_TICKS = 21;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function TickMeter({
  value,
  min,
  max,
  count,
  tone,
  target,
  tolerance,
  done,
}: {
  value: number;
  min: number;
  max: number;
  count: number;
  tone: "cobalt" | "yellow";
  target: number;
  tolerance: number;
  done: boolean;
}) {
  const ratio = (Math.min(max, Math.max(min, value)) - min) / (max - min);
  const lit = Math.round(ratio * (count - 1));
  const targetStart = ((target - tolerance - min) / (max - min)) * 100;
  const targetWidth = ((tolerance * 2) / (max - min)) * 100;
  return (
    <div
      className={`tick-meter tick-meter-${tone} ${done ? "is-done" : ""}`.trim()}
      aria-hidden="true"
      style={{ ["--target-start" as string]: `${targetStart}%`, ["--target-width" as string]: `${targetWidth}%` }}
    >
      <span className="tick-meter-band" />
      {Array.from({ length: count }, (_, index) => (
        <i key={index} className={index <= lit ? "on" : undefined} />
      ))}
    </div>
  );
}

export function CalibrationView() {
  const [clock, setClock] = useState<number>(CLOCK_INSTRUMENT.start);
  const [fabric, setFabric] = useState<number>(FABRIC_INSTRUMENT.start);
  const [clockDone, setClockDone] = useState(false);
  const [fabricDone, setFabricDone] = useState(false);
  const [schemaDone, setSchemaDone] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [completedAt, setCompletedAt] = useState<string | undefined>(undefined);
  const [holding, setHolding] = useState(false);
  const [holdPct, setHoldPct] = useState(0);
  const [sealMsg, setSealMsg] = useState("Press and hold the wax seal to make it official.");
  const holdTimer = useRef<number | null>(null);
  const holdInterval = useRef<number | null>(null);
  const holdingRef = useRef(false);

  useEffect(() => {
    const stored = readCalibrationProgress();
    setClockDone(stored.clock);
    setFabricDone(stored.fabric);
    setSchemaDone(stored.schema);
    setCompleted(stored.completed);
    setCompletedAt(stored.completedAt);
    if (stored.clock) setClock(CLOCK_INSTRUMENT.target);
    if (stored.fabric) setFabric(FABRIC_INSTRUMENT.target);
    if (stored.schema) setSealMsg("Sealed. The certificate is ready.");
  }, []);

  useEffect(
    () => () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (holdInterval.current) window.clearInterval(holdInterval.current);
    },
    [],
  );

  const clearTimers = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    if (holdInterval.current) window.clearInterval(holdInterval.current);
    holdTimer.current = null;
    holdInterval.current = null;
  };

  const finishSeal = useCallback(() => {
    clearTimers();
    holdingRef.current = false;
    setHolding(false);
    setHoldPct(100);
    const stamp = completedAt ?? new Date().toISOString();
    setSchemaDone(true);
    setCompleted(true);
    setCompletedAt(stamp);
    setSealMsg("Sealed. The certificate is ready.");
    writeCalibrationProgress({
      clock: true,
      fabric: true,
      schema: true,
      completed: true,
      completedAt: stamp,
      certificateId: CERTIFICATE_ID,
    });
  }, [completedAt]);

  const startHold = useCallback(() => {
    if (!clockDone || !fabricDone || schemaDone || completed || holdingRef.current) return;
    if (prefersReducedMotion()) {
      finishSeal();
      return;
    }
    holdingRef.current = true;
    setHolding(true);
    setHoldPct(0);
    setSealMsg("Hold…");
    const started = window.performance.now();
    holdTimer.current = window.setTimeout(() => finishSeal(), SEAL_HOLD_MS);
    holdInterval.current = window.setInterval(() => {
      const pct = Math.min(100, ((window.performance.now() - started) / SEAL_HOLD_MS) * 100);
      setHoldPct(pct);
    }, 40);
  }, [clockDone, completed, fabricDone, finishSeal, schemaDone]);

  const cancelHold = useCallback(() => {
    if (!holdingRef.current) return;
    clearTimers();
    holdingRef.current = false;
    setHolding(false);
    setHoldPct(0);
    setSealMsg("Not yet. Keep holding until the wax gives way.");
  }, []);

  function handleClock(value: number) {
    if (clockDone) return;
    setClock(value);
    if (isClockInTune(value)) {
      setClockDone(true);
      writeCalibrationProgress({
        clock: true,
        fabric: fabricDone,
        schema: schemaDone,
        completed: false,
        ...(completedAt ? { completedAt } : {}),
      });
    }
  }

  function handleFabric(value: number) {
    if (fabricDone) return;
    setFabric(value);
    if (isFabricBalanced(value)) {
      setFabricDone(true);
      writeCalibrationProgress({
        clock: clockDone,
        fabric: true,
        schema: schemaDone,
        completed: false,
        ...(completedAt ? { completedAt } : {}),
      });
    }
  }

  function startOver() {
    clearTimers();
    holdingRef.current = false;
    clearCalibrationProgress();
    setClock(CLOCK_INSTRUMENT.start);
    setFabric(FABRIC_INSTRUMENT.start);
    setClockDone(false);
    setFabricDone(false);
    setSchemaDone(false);
    setCompleted(false);
    setCompletedAt(undefined);
    setHolding(false);
    setHoldPct(0);
    setSealMsg("Press and hold the wax seal to make it official.");
  }

  const aligned = [clockDone, fabricDone, schemaDone].filter(Boolean).length;
  const instrumentsReady = clockDone && fabricDone;
  const clockOffset = Math.abs(clock - CLOCK_INSTRUMENT.target);
  const fabricOffset = Math.abs(fabric - FABRIC_INSTRUMENT.target);

  return (
    <div className="calibration">
      <div className="cal-grid">
        <div className="cal-panel">
          <p className="eyebrow">
            <span className="eyebrow-index">Calibration</span> After the note
          </p>
          <h1 id="cal-title" className="cal-title">
            The Overlord&apos;s <em>Calibration.</em>
          </h1>
          <p className="cal-lede">
            A machine is never finished, only tuned. Set the clock, balance the fabric, then press
            the wax seal — and this page will draw up your certificate as Schema Overlord.
          </p>

          <div className="cal-progress" role="status" aria-live="polite">
            <span className="mono-label">Aligned</span>
            <span className="cal-progress-pips" aria-hidden="true">
              <i className={clockDone ? "on" : undefined} />
              <i className={fabricDone ? "on" : undefined} />
              <i className={schemaDone ? "on" : undefined} />
            </span>
            <strong>{aligned} / 3</strong>
          </div>

          <ol className="cal-dials">
            <li className={`dial-row ${clockDone ? "done" : ""} ${!clockDone ? "active" : ""}`.trim()}>
              <span className="dial-num">01</span>
              <div className="dial-body">
                <div className="dial-head">
                  <div>
                    <span className="dial-name">Tune the clock</span>
                    <small>
                      {clockDone
                        ? "The clock sits at 72 MHz. Good place for it."
                        : "Slide the processor clock into the band around 72 MHz."}
                    </small>
                  </div>
                  <span className="dial-value" aria-hidden="true">
                    {clock}
                    <small>MHz</small>
                  </span>
                </div>
                <TickMeter
                  value={clock}
                  min={CLOCK_INSTRUMENT.min}
                  max={CLOCK_INSTRUMENT.max}
                  count={CLOCK_TICKS}
                  tone="cobalt"
                  target={CLOCK_INSTRUMENT.target}
                  tolerance={CLOCK_INSTRUMENT.tolerance}
                  done={clockDone}
                />
                <input
                  className="cal-slider"
                  type="range"
                  min={CLOCK_INSTRUMENT.min}
                  max={CLOCK_INSTRUMENT.max}
                  step={1}
                  value={clock}
                  disabled={clockDone}
                  onChange={(event) => handleClock(Number(event.target.value))}
                  aria-label="Processor clock frequency"
                  aria-valuetext={`${clock} megahertz, simulated. Target 72 megahertz.`}
                />
                <div className="dial-scale" aria-hidden="true">
                  <span>{CLOCK_INSTRUMENT.min}</span>
                  <span>target band · 70–74</span>
                  <span>{CLOCK_INSTRUMENT.max}</span>
                </div>
              </div>
              <span className={`dial-done ${clockDone ? "" : "is-pending"}`}>
                {clockDone ? (
                  <>
                    <Check size={12} aria-hidden="true" /> In tune
                  </>
                ) : (
                  `${clockOffset} MHz off`
                )}
              </span>
            </li>

            <li className={`dial-row ${fabricDone ? "done" : ""} ${clockDone && !fabricDone ? "active" : ""}`.trim()}>
              <span className="dial-num">02</span>
              <div className="dial-body">
                <div className="dial-head">
                  <div>
                    <span className="dial-name">Balance the fabric</span>
                    <small>
                      {fabricDone
                        ? "Every lane is balanced. Nothing has to fight for a road home."
                        : "Centre the chipset fabric at 50, within three points either way."}
                    </small>
                  </div>
                  <span className="dial-value" aria-hidden="true">
                    {fabric}
                    <small>%</small>
                  </span>
                </div>
                <TickMeter
                  value={fabric}
                  min={FABRIC_INSTRUMENT.min}
                  max={FABRIC_INSTRUMENT.max}
                  count={FABRIC_TICKS}
                  tone="yellow"
                  target={FABRIC_INSTRUMENT.target}
                  tolerance={FABRIC_INSTRUMENT.tolerance}
                  done={fabricDone}
                />
                <input
                  className="cal-slider cal-slider-yellow"
                  type="range"
                  min={FABRIC_INSTRUMENT.min}
                  max={FABRIC_INSTRUMENT.max}
                  step={1}
                  value={fabric}
                  disabled={fabricDone}
                  onChange={(event) => handleFabric(Number(event.target.value))}
                  aria-label="Chipset fabric balance"
                  aria-valuetext={`${fabric} percent, simulated. Balanced at 50 percent.`}
                />
                <div className="dial-scale" aria-hidden="true">
                  <span>0</span>
                  <span>target band · 47–53</span>
                  <span>100</span>
                </div>
              </div>
              <span className={`dial-done ${fabricDone ? "" : "is-pending"}`}>
                {fabricDone ? (
                  <>
                    <Check size={12} aria-hidden="true" /> Balanced
                  </>
                ) : (
                  `${fabricOffset} pts off`
                )}
              </span>
            </li>

            <li className={`dial-row ${schemaDone ? "done" : ""} ${instrumentsReady && !schemaDone ? "active" : ""}`.trim()}>
              <span className="dial-num">03</span>
              <div className="dial-body">
                <div className="dial-head">
                  <div>
                    <span className="dial-name">Seal the schema</span>
                    <small>
                      {schemaDone
                        ? "The wax is set. The Schema Overlord is officially calibrated."
                        : instrumentsReady
                          ? "Press and hold the wax seal for a moment. Let go early and it stays soft."
                          : "Set both instruments first. The wax only takes to a balanced machine."}
                    </small>
                  </div>
                  <button
                    type="button"
                    className={`cal-seal-btn ${holding ? "is-holding" : ""} ${schemaDone ? "is-sealed" : ""}`.trim()}
                    style={{ ["--seal-hold" as string]: `${holdPct}%` }}
                    disabled={!instrumentsReady || schemaDone || completed}
                    onPointerDown={(event) => {
                      if (event.button !== 0 && event.pointerType === "mouse") return;
                      event.preventDefault();
                      startHold();
                    }}
                    onPointerUp={cancelHold}
                    onPointerLeave={cancelHold}
                    onPointerCancel={cancelHold}
                    onKeyDown={(event) => {
                      if (event.key !== " " && event.key !== "Enter") return;
                      event.preventDefault();
                      if (event.repeat) return;
                      startHold();
                    }}
                    onKeyUp={(event) => {
                      if (event.key !== " " && event.key !== "Enter") return;
                      event.preventDefault();
                      cancelHold();
                    }}
                    onBlur={cancelHold}
                    aria-label={
                      schemaDone
                        ? "Schema sealed"
                        : instrumentsReady
                          ? "Press and hold to seal the schema"
                          : "Seal the schema — tune both instruments first"
                    }
                  >
                    <span className="cal-seal-wax" aria-hidden="true">
                      {schemaDone ? <Check size={18} /> : <Stamp size={18} />}
                    </span>
                    <span className="cal-seal-copy">
                      <strong>{schemaDone ? "Schema sealed" : holding ? "Pressing…" : "Hold to seal"}</strong>
                      <small>{schemaDone ? "Certificate issued" : "About a second of pressure"}</small>
                    </span>
                  </button>
                </div>
                <p className="cal-seal-msg" role="status" aria-live="polite">
                  {sealMsg}
                </p>
              </div>
              <span className={`dial-done ${schemaDone ? "" : "is-pending"}`}>
                {schemaDone ? (
                  <>
                    <Check size={12} aria-hidden="true" /> Sealed
                  </>
                ) : (
                  "Waiting on wax"
                )}
              </span>
            </li>
          </ol>

          <p className="cal-fine">
            A small ritual, just for you — saved only in this browser. The instruments are
            simulated; nothing here measures hardware.
          </p>
        </div>

        <div className="cal-cert-col">
          {completed ? (
            <>
              <div className="cal-issued">
                <p className="mono-label">
                  <span className="status-dot" aria-hidden="true" /> Certificate issued ·{" "}
                  {CERTIFICATE_COPY.number}
                </p>
                <button type="button" className="btn btn-primary cal-print-btn" onClick={() => window.print()}>
                  <Printer size={15} aria-hidden="true" /> Print certificate
                </button>
                <button type="button" className="btn btn-ghost cal-reset-btn" onClick={startOver}>
                  <RotateCcw size={14} aria-hidden="true" /> Start over
                </button>
              </div>

              <section className="certificate" id="certificate" aria-labelledby="cert-title">
                <div className="cert-inner">
                  <div className="cert-top">
                    <span>{CERTIFICATE_COPY.issuer}</span>
                    <span>{CERTIFICATE_COPY.serial}</span>
                  </div>
                  <div className="cert-rule" />
                  <p className="cert-kicker">{CERTIFICATE_COPY.kicker}</p>
                  <h2 id="cert-title">{CERTIFICATE_COPY.title}</h2>
                  <p className="cert-name">{CERTIFICATE_COPY.name}</p>
                  <p className="cert-desc">{CERTIFICATE_COPY.description}</p>
                  <p className="cert-charms">{CERTIFICATE_COPY.charms}</p>
                  <div className="cert-bottom">
                    <div className="cert-sign">
                      <span className="sig">{CERTIFICATE_COPY.signature}</span>
                      <span className="sig-line" aria-hidden="true" />
                      <small>{CERTIFICATE_COPY.signatureNote}</small>
                    </div>
                    <div className="wax-seal" aria-hidden="true">
                      α
                    </div>
                  </div>
                  <p className="cert-number">
                    Certificate no. {CERTIFICATE_COPY.number} · Christmas Day, 2026
                  </p>
                </div>
              </section>

              <p className="cal-issued-note">
                Signed, sealed and ready to print. Next: read how this place was made in the{" "}
                <Link href="/logbook">
                  Logbook <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </p>
            </>
          ) : (
            <div className="cal-locked" aria-label="Certificate preview, sealed until calibration is complete">
              <div className="cal-locked-frame">
                <p className="mono-label">Certificate of Schematic Excellence</p>
                <div className="cal-locked-seal" aria-hidden="true">
                  <Lock size={22} />
                  <span>α</span>
                </div>
                <h2>
                  A certificate for the <em>Schema Overlord.</em>
                </h2>
                <p>
                  Three small things stand between you and a signed, sealed, printable certificate
                  for Jeffrey Agadia. The list below keeps track.
                </p>
                <ul className="cal-locked-list">
                  <li className={clockDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{clockDone ? <Check size={13} /> : "01"}</span>
                    Tune the clock to 72 MHz
                  </li>
                  <li className={fabricDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{fabricDone ? <Check size={13} /> : "02"}</span>
                    Balance the fabric at 50
                  </li>
                  <li className={schemaDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{schemaDone ? <Check size={13} /> : "03"}</span>
                    Press and hold the wax seal
                  </li>
                </ul>
                <p className="cal-locked-serial">
                  Certificate no. {CERTIFICATE_ID} · Christmas 2026
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
