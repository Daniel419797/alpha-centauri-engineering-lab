"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type AudioEngine = {
  ctx: AudioContext;
  master: GainNode;
  stop: () => void;
};

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Optional ambient sound, off by default: a low fan hum and occasional relay
 * clicks synthesized with Web Audio. No audio files, no autoplay, no network.
 */
export function AmbientSound() {
  const [on, setOn] = useState(false);
  const [supported, setSupported] = useState(true);
  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    const Ctor = typeof window === "undefined" ? undefined : window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!Ctor) setSupported(false);
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  const startEngine = useCallback((): AudioEngine | null => {
    const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Fan hum: two quiet low oscillators through a soft low-pass filter.
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = "lowpass";
    humFilter.frequency.value = 210;
    humFilter.Q.value = 0.6;
    humFilter.connect(master);

    const hum = ctx.createOscillator();
    hum.type = "sine";
    hum.frequency.value = 58;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.055;
    hum.connect(humGain);
    humGain.connect(humFilter);

    const overtone = ctx.createOscillator();
    overtone.type = "triangle";
    overtone.frequency.value = 116.6;
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.016;
    overtone.connect(overtoneGain);
    overtoneGain.connect(humFilter);

    // Slow breathing on the hum so it feels like air moving, not a test tone.
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(humGain.gain);

    hum.start();
    overtone.start();
    lfo.start();

    const now = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.85, now + 1.1);

    // Occasional relay clicks: short filtered blips, scheduled at random.
    let clickTimer = 0;
    let stopped = false;
    const click = () => {
      if (stopped) return;
      const t = ctx.currentTime + 0.01;
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(1600 + Math.random() * 700, t);
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.0001, t);
      envelope.gain.exponentialRampToValueAtTime(0.022, t + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(envelope);
      envelope.connect(master);
      osc.start(t);
      osc.stop(t + 0.07);
      if (Math.random() > 0.55) {
        const second = ctx.createOscillator();
        second.type = "triangle";
        second.frequency.value = 520 + Math.random() * 120;
        const secondEnv = ctx.createGain();
        secondEnv.gain.setValueAtTime(0.0001, t + 0.07);
        secondEnv.gain.exponentialRampToValueAtTime(0.014, t + 0.075);
        secondEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        second.connect(secondEnv);
        secondEnv.connect(master);
        second.start(t + 0.06);
        second.stop(t + 0.16);
      }
      clickTimer = window.setTimeout(click, 2400 + Math.random() * 3200);
    };
    clickTimer = window.setTimeout(click, 1600);

    const stop = () => {
      stopped = true;
      window.clearTimeout(clickTimer);
      try {
        const end = ctx.currentTime + 0.18;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.0001, end);
        window.setTimeout(() => {
          try {
            hum.stop();
            overtone.stop();
            lfo.stop();
          } catch {
            // Oscillators may already be stopped.
          }
          void ctx.close().catch(() => {});
        }, 260);
      } catch {
        void ctx.close().catch(() => {});
      }
    };

    return { ctx, master, stop };
  }, []);

  const toggle = useCallback(async () => {
    if (on) {
      engineRef.current?.stop();
      engineRef.current = null;
      setOn(false);
      return;
    }
    try {
      const engine = startEngine();
      if (!engine) {
        setSupported(false);
        return;
      }
      engineRef.current = engine;
      try {
        await engine.ctx.resume();
      } catch {
        // Some browsers keep the context suspended until a later gesture; the
        // toggle still reflects intent and audio starts when permitted.
      }
      setOn(true);
    } catch {
      setSupported(false);
    }
  }, [on, startEngine]);

  return (
    <div className="ambient">
      <button
        type="button"
        className="ambient-toggle"
        aria-pressed={on}
        onClick={() => {
          void toggle();
        }}
        disabled={!supported}
      >
        <span className="ambient-toggle-icon" aria-hidden="true">
          {on ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </span>
        <span className="ambient-toggle-text">
          Ambient sound
          <small>{supported ? (on ? "On · fan hum and relay clicks" : "Off · press to listen") : "Not available in this browser"}</small>
        </span>
      </button>
    </div>
  );
}
