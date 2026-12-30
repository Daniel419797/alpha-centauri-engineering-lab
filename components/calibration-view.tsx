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
  tone: "copper" | "lime";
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
    setSealMsg("Nearly — keep holding until the wax gives way.");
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
            <span className="eyebrow-index">04</span> AFTER THE NOTE · CALIBRATION RITUAL
          </p>
          <h1 id="cal-title" className="cal-title">
            The Overlord&apos;s <em>Calibration.</em>
          </h1>
          <p className="cal-lede">
            A well-kept machine is never finished — only tuned. Three small instruments stand
            between a good board and a legendary one. Align them all and the observatory will draw
            up your certificate.
          </p>

          <div className="cal-progress" role="status" aria-live="polite">
            <span className="mono-label">INSTRUMENTS ALIGNED</span>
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
                    <span className="dial-name">TUNE THE CLOCK</span>
                    <small>
                      {clockDone
                        ? "The clock hums at 72 MHz. Curiosity, resonance intact."
                        : "Slide the processor clock into the brass band around 72 MHz."}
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
                  tone="copper"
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
                  <span>band · 70–74</span>
                  <span>{CLOCK_INSTRUMENT.max}</span>
                </div>
              </div>
              <span className={`dial-done ${clockDone ? "" : "is-pending"}`}>
                {clockDone ? (
                  <>
                    <Check size={12} aria-hidden="true" /> IN TUNE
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
                    <span className="dial-name">BALANCE THE FABRIC</span>
                    <small>
                      {fabricDone
                        ? "Every lane balanced. No signal has to fight for a road home."
                        : "Centre the chipset fabric beam at 50 — within three points either way."}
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
                  tone="lime"
                  target={FABRIC_INSTRUMENT.target}
                  tolerance={FABRIC_INSTRUMENT.tolerance}
                  done={fabricDone}
                />
                <input
                  className="cal-slider cal-slider-lime"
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
                  <span>balanced · 47–53</span>
                  <span>100</span>
                </div>
              </div>
              <span className={`dial-done ${fabricDone ? "" : "is-pending"}`}>
                {fabricDone ? (
                  <>
                    <Check size={12} aria-hidden="true" /> BALANCED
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
                    <span className="dial-name">SEAL THE SCHEMA</span>
                    <small>
                      {schemaDone
                        ? "The wax is set. The Schema Overlord is officially calibrated."
                        : instrumentsReady
                          ? "Press and hold the wax seal for a moment — release early and it stays soft."
                          : "Tune both instruments first; the wax only takes to a balanced machine."}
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
                      <small>{schemaDone ? "Certificate issued" : "about a second of pressure"}</small>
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
                    <Check size={12} aria-hidden="true" /> SEALED
                  </>
                ) : (
                  "Awaiting wax"
                )}
              </span>
            </li>
          </ol>

          <p className="cal-fine">
            A local ritual, saved only in this browser. Simulated instruments — no hardware is
            measured or monitored.
          </p>
        </div>

        <div className="cal-cert-col">
          {completed ? (
            <>
              <div className="cal-issued">
                <p className="mono-label">
                  <span className="status-dot" aria-hidden="true" /> CERTIFICATE ISSUED ·{" "}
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
                <span className="cert-frame" aria-hidden="true" />
                <svg className="cert-orbit" viewBox="0 0 586 700" aria-hidden="true">
                  <g fill="none" stroke="rgba(120,92,54,0.22)" strokeWidth="1">
                    <circle cx="293" cy="350" r="248" strokeDasharray="1 9" />
                    <ellipse cx="293" cy="350" rx="270" ry="110" transform="rotate(-18 293 350)" />
                    <ellipse cx="293" cy="350" rx="240" ry="170" transform="rotate(22 293 350)" stroke="rgba(120,92,54,0.14)" />
                  </g>
                  <circle cx="511" cy="264" r="3" fill="#b4632c" opacity="0.55" />
                  <circle cx="78" cy="430" r="2.4" fill="#5a7a2d" opacity="0.5" />
                </svg>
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
                    CERTIFICATE NO. {CERTIFICATE_COPY.number} · CHRISTMAS DAY, 2026
                  </p>
                </div>
              </section>

              <p className="cal-issued-note">
                Signed, sealed and printable. Next: see how the observatory was made in the{" "}
                <Link href="/logbook">
                  Logbook <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </p>
            </>
          ) : (
            <div className="cal-locked" aria-label="Certificate preview, sealed until calibration is complete">
              <div className="cal-locked-frame">
                <p className="mono-label">CERTIFICATE OF SCHEMATIC EXCELLENCE</p>
                <div className="cal-locked-seal" aria-hidden="true">
                  <Lock size={22} />
                  <span>α</span>
                </div>
                <h2>
                  A certificate for the <em>Schema Overlord.</em>
                </h2>
                <p>
                  Awaiting three instruments. When the clock, the fabric and the wax all agree,
                  this plate becomes a signed, sealed and printable certificate for Jeffrey Agadia.
                </p>
                <ul className="cal-locked-list">
                  <li className={clockDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{clockDone ? "✦" : "01"}</span> Tune the clock to 72 MHz
                  </li>
                  <li className={fabricDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{fabricDone ? "✦" : "02"}</span> Balance the fabric at 50
                  </li>
                  <li className={schemaDone ? "is-done" : undefined}>
                    <span aria-hidden="true">{schemaDone ? "✦" : "03"}</span> Press and hold the wax seal
                  </li>
                </ul>
                <p className="cal-locked-serial">
                  CERTIFICATE NO. {CERTIFICATE_ID} · CHRISTMAS 2026
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
