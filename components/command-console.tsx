"use client";

import { ArrowRight, CornerDownLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { CERTIFICATE_ID } from "@/lib/calibration";
import { requestOpenNote } from "@/lib/gift-events";
import { readCalibrationProgress, subscribeToProgress } from "@/lib/progress";
import { HARDWARE, HARDWARE_BY_ID, type HardwareId } from "./hardware-data";

const WELCOME = [
  "Alpha Centauri operator console — v3.0",
  "Type `help` to see what this machine knows.",
];

const SUGGESTIONS = [
  "help",
  "whoami",
  "system.scan",
  "hardware.inspect",
  "christmas.message",
  "note",
  "overlord",
  "signal",
];

const COMMANDS = [
  "help",
  "whoami",
  "system.scan",
  "hardware.inspect",
  "schema.status",
  "christmas.message",
  "signal",
  "atlas",
  "overlord",
  "logbook",
  "note",
  "ls",
  "proxima",
  "clear",
];

const HELP_LINES = [
  "Available commands:",
  "  help               show this list",
  "  whoami             who this observatory belongs to",
  "  system.scan        overview of the concept machine",
  "  hardware.inspect   inspect the six modelled components (or: hardware.inspect cpu)",
  "  schema.status      check the Schema Overlord's domain",
  "  christmas.message  a seasonal transmission",
  "  signal             open the Signal Room — one thought, end to end",
  "  atlas              open the Specimen Atlas — six plates",
  "  overlord           check (or begin) the Overlord's Calibration",
  "  logbook            open the making-of logbook",
  "  note               break the seal on Daniel's note",
  "  ls                 list what lives in this corner of the internet",
  "  proxima            a nearer star, if you know its name",
  "  clear              wipe the console",
];

const OUTPUT: Record<string, string[]> = {
  whoami: ["Jeffrey Agadia", "Alias: Alpha Centauri", "Designation: Schema Overlord", "Status: curious"],
  "system.scan": [
    "System model: conceptual, studio-lit, fully inspectable",
    "Processor · Memory · NVMe storage · Interconnect · Rear I/O · Power",
    "Six components online. Scroll up to The Machine to turn them over.",
  ],
  "schema.status": ["Constraints: enforced", "Relationships: consistent", "Integrity: intact."],
  "christmas.message": [
    "Merry Christmas, Jeffrey.",
    "Keep building things worth understanding.",
    "— Daniel",
  ],
  ls: [
    "machine/   console/   note.txt   README.md",
    "signal/   atlas/   overlord/   logbook/   .proxima/",
  ],
};

type TextKind = "command" | "output" | "hint";

type ConsoleEntry =
  | { id: number; kind: TextKind; text: string }
  | { id: number; kind: "hardware"; partId: HardwareId; line: string }
  | { id: number; kind: "certificate"; lines: string[] }
  | { id: number; kind: "link"; href: string; label: string; text: string };

const MAX_LINES = 90;

function welcomeEntries(): ConsoleEntry[] {
  return WELCOME.map((text, index) => ({ id: index + 1, kind: "output" as const, text }));
}

export function CommandConsole() {
  const router = useRouter();
  const [lines, setLines] = useState<ConsoleEntry[]>(welcomeEntries);
  const [value, setValue] = useState("");
  const [completions, setCompletions] = useState<string[] | null>(null);
  const [calibrated, setCalibrated] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef(WELCOME.length + 1);
  const timersRef = useRef<number[]>([]);
  const pendingRef = useRef<ConsoleEntry[]>([]);
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const draftRef = useRef("");

  const nextId = useCallback(() => {
    idRef.current += 1;
    return idRef.current;
  }, []);

  const appendEntries = useCallback((entries: ConsoleEntry[]) => {
    if (entries.length === 0) return;
    setLines((previous) => [...previous, ...entries].slice(-MAX_LINES));
  }, []);

  /** Immediately reveal anything still typing so a new command never interleaves. */
  const flushPending = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
    const pending = pendingRef.current;
    pendingRef.current = [];
    if (pending.length > 0) appendEntries(pending);
  }, [appendEntries]);

  const scheduleEntries = useCallback(
    (entries: ConsoleEntry[], stepMs = 58) => {
      if (entries.length === 0) return;
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        appendEntries(entries);
        return;
      }
      appendEntries([entries[0]]);
      entries.slice(1).forEach((entry, index) => {
        pendingRef.current.push(entry);
        const timer = window.setTimeout(
          () => {
            pendingRef.current = pendingRef.current.filter((item) => item !== entry);
            timersRef.current = timersRef.current.filter((id) => id !== timer);
            appendEntries([entry]);
          },
          (index + 1) * stepMs + 36,
        );
        timersRef.current.push(timer);
      });
    },
    [appendEntries],
  );

  useEffect(() => {
    const node = outputRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  useEffect(() => {
    const sync = () => setCalibrated(readCalibrationProgress().completed);
    sync();
    return subscribeToProgress((key) => {
      if (!key || key === "calibration") sync();
    });
  }, []);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    },
    [],
  );

  const textEntries = useCallback(
    (kind: TextKind, texts: string[]): ConsoleEntry[] =>
      texts.map((text) => ({ id: nextId(), kind, text })),
    [nextId],
  );

  const runCommand = useCallback(
    (raw: string) => {
      const command = raw.trim();
      if (!command) return;
      const normalized = command.toLowerCase().replace(/\s+/g, " ");

      historyRef.current = [...historyRef.current, command].slice(-30);
      historyIndexRef.current = -1;
      draftRef.current = "";
      setCompletions(null);

      flushPending();

      if (normalized === "clear") {
        pendingRef.current = [];
        setLines([]);
        setValue("");
        return;
      }

      const entries: ConsoleEntry[] = [{ id: nextId(), kind: "command", text: `> ${command}` }];

      const navigate = (href: string) => {
        router.push(href);
      };

      if (normalized === "note") {
        requestOpenNote();
        entries.push(...textEntries("output", ["Breaking the seal…"]));
      } else if (normalized === "help") {
        entries.push(...textEntries("output", HELP_LINES));
      } else if (normalized === "hardware.inspect" || normalized.startsWith("hardware.inspect ")) {
        const target = normalized.slice("hardware.inspect".length).trim();
        const matched = target
          ? HARDWARE.find(
              (part) =>
                part.id === target ||
                part.short.toLowerCase() === target ||
                part.name.toLowerCase() === target,
            )
          : undefined;
        if (target && !matched) {
          entries.push(
            ...textEntries("output", [
              `No such component: ${command.slice("hardware.inspect".length).trim()}`,
              "Try one of: cpu, memory, storage, fabric, io, power — or run hardware.inspect for all six.",
            ]),
          );
        } else {
          const parts = matched ? [matched] : HARDWARE;
          parts.forEach((part) => {
            entries.push({
              id: nextId(),
              kind: "hardware",
              partId: part.id,
              line: `${part.short.toUpperCase().padEnd(7)} — ${part.role.toLowerCase()}`,
            });
          });
        }
      } else if (normalized === "overlord") {
        const calibration = readCalibrationProgress();
        setCalibrated(calibration.completed);
        if (calibration.completed) {
          entries.push(
            ...textEntries("output", [
              "Calibration complete — all three instruments aligned.",
              "Certificate of Schematic Excellence",
              "  Recipient:  Jeffrey Agadia — Schema Overlord",
              "  Issued:     Christmas Day, 2026",
              `  Serial:     ${CERTIFICATE_ID}`,
              "  Signed:     Daniel · Engineering, with intent.",
            ]),
          );
          entries.push({
            id: nextId(),
            kind: "link",
            href: "/overlord",
            label: "View and print your certificate",
            text: `Certificate ${CERTIFICATE_ID}`,
          });
        } else {
          const aligned = [calibration.clock, calibration.fabric, calibration.schema].filter(Boolean).length;
          entries.push(
            ...textEntries("output", [
              "Calibration incomplete — the certificate is still sealed.",
              "Three instruments await: tune the clock, balance the fabric, seal the schema.",
              `Aligned so far: ${aligned} / 3.`,
            ]),
          );
          entries.push({
            id: nextId(),
            kind: "link",
            href: "/overlord",
            label: "Open the Calibration",
            text: "AC-2026-1225 · waiting for the Schema Overlord",
          });
        }
      } else if (normalized === "signal") {
        entries.push(...textEntries("output", ["Opening the Signal Room — one thought, end to end…"]));
        navigate("/signal");
      } else if (normalized === "atlas") {
        entries.push(...textEntries("output", ["Opening the Specimen Atlas — six plates…"]));
        navigate("/atlas");
      } else if (normalized === "logbook") {
        entries.push(...textEntries("output", ["Opening the making-of logbook…"]));
        navigate("/logbook");
      } else if (normalized === "proxima") {
        entries.push(...textEntries("output", ["Proxima… the nearest star. You know how to look."]));
        navigate("/proxima");
      } else if (normalized === "sudo" || normalized.startsWith("sudo ")) {
        entries.push(
          ...textEntries("output", ["Nice try, Schema Overlord. No root here — only curiosity."]),
        );
      } else if (
        normalized === "cat note.txt" ||
        normalized === "cat letter" ||
        normalized === "cat note"
      ) {
        entries.push(
          ...textEntries("output", [
            "The note is sealed. Type `note` (or press the wax seal below) to open it.",
          ]),
        );
      } else if (OUTPUT[normalized]) {
        entries.push(...textEntries("output", OUTPUT[normalized]));
      } else {
        entries.push(
          ...textEntries("output", [
            `Command not found: ${command}`,
            "Type `help` to see what this console knows.",
          ]),
        );
      }

      scheduleEntries(entries);
      setValue("");
    },
    [flushPending, nextId, router, scheduleEntries, textEntries],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(value);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      const history = historyRef.current;
      if (history.length === 0) return;
      event.preventDefault();
      if (historyIndexRef.current === -1) {
        draftRef.current = value;
        historyIndexRef.current = history.length - 1;
      } else {
        historyIndexRef.current = Math.max(0, historyIndexRef.current - 1);
      }
      setValue(history[historyIndexRef.current]);
      setCompletions(null);
      return;
    }
    if (event.key === "ArrowDown") {
      if (historyIndexRef.current === -1) return;
      event.preventDefault();
      const history = historyRef.current;
      if (historyIndexRef.current >= history.length - 1) {
        historyIndexRef.current = -1;
        setValue(draftRef.current);
      } else {
        historyIndexRef.current += 1;
        setValue(history[historyIndexRef.current]);
      }
      setCompletions(null);
      return;
    }
    if (event.key === "Tab") {
      if (event.shiftKey) return;
      const typed = value.trim().toLowerCase();
      if (!typed) return;
      // Repeated Tab presses cycle through the alternatives already offered.
      if (completions && completions.length > 1) {
        const offeredIndex = completions.indexOf(typed);
        if (offeredIndex !== -1) {
          event.preventDefault();
          setValue(completions[(offeredIndex + 1) % completions.length]);
          return;
        }
      }
      const matches = COMMANDS.filter((command) => command.startsWith(typed));
      if (matches.length === 0) return;
      event.preventDefault();
      if (matches.length === 1) {
        setValue(matches[0]);
        setCompletions(null);
        return;
      }
      setValue(matches[0]);
      setCompletions(matches);
      return;
    }
    if (event.key === "Escape") {
      setCompletions(null);
    }
  }

  return (
    <div className="console-window">
      <div className="terminal-bar">
        <span className="terminal-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal-title">alpha-centauri — operator console</span>
        <span className={`terminal-badge ${calibrated ? "is-calibrated" : ""}`}>
          {calibrated ? `CALIBRATED · ${CERTIFICATE_ID}` : "LOCAL · SIMULATED"}
        </span>
      </div>

      <div
        ref={outputRef}
        className="terminal-output"
        role="log"
        aria-live="polite"
        aria-label="Console output"
        tabIndex={0}
      >
        {lines.length === 0 ? (
          <p className="terminal-empty">Console cleared. Type a command below.</p>
        ) : (
          lines.map((entry) => {
            if (entry.kind === "hardware") {
              const part = HARDWARE_BY_ID[entry.partId];
              return (
                <div key={entry.id} className="console-hw-card">
                  <div className="console-hw-head">
                    <span className="console-hw-index">{part.index}</span>
                    <strong className="console-hw-name">{part.name}</strong>
                    <Link className="console-hw-link" href={`/atlas/${part.id}`}>
                      Plate {part.index} <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="console-hw-line">{entry.line}</p>
                  <p className="console-hw-signal">{part.signal}</p>
                </div>
              );
            }
            if (entry.kind === "certificate") {
              return (
                <div key={entry.id} className="terminal-cert-card">
                  <p className="terminal-cert-kicker">Certificate of Schematic Excellence</p>
                  <strong>Schema Overlord — Jeffrey Agadia</strong>
                  {entry.lines.map((line) => (
                    <p key={line} className="terminal-line">
                      {line}
                    </p>
                  ))}
                </div>
              );
            }
            if (entry.kind === "link") {
              return (
                <div key={entry.id} className="terminal-action-line">
                  <Link className="terminal-action" href={entry.href}>
                    {entry.label} <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                  <span className="terminal-action-note">{entry.text}</span>
                </div>
              );
            }
            return (
              <p
                key={entry.id}
                className={`terminal-line ${entry.kind === "command" ? "is-command" : entry.kind === "hint" ? "is-hint" : ""}`.trim()}
              >
                {entry.text}
              </p>
            );
          })
        )}
      </div>

      <form className="terminal-form" onSubmit={handleSubmit}>
        <label className="terminal-prompt" htmlFor="console-input">
          <span className="terminal-prompt-full">jeffrey@alpha-centauri</span>
          <span className="terminal-prompt-short">α</span>
          <span className="terminal-prompt-sep">:~$</span>
        </label>
        <input
          ref={inputRef}
          id="console-input"
          className="terminal-input"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setCompletions(null);
            historyIndexRef.current = -1;
          }}
          onKeyDown={handleKeyDown}
          placeholder="type a command… (Tab completes, ↑ recalls)"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Enter a console command"
          aria-describedby="console-input-hint"
        />
        <button className="terminal-submit" type="submit" aria-label="Run command">
          <CornerDownLeft size={15} aria-hidden="true" />
        </button>
      </form>

      <p id="console-input-hint" className="terminal-keyhint">
        <kbd>Tab</kbd> complete <span aria-hidden="true">·</span> <kbd>↑</kbd> history{" "}
        <span aria-hidden="true">·</span> <kbd>Enter</kbd> run
      </p>

      {completions && (
        <div className="terminal-completions" aria-live="polite">
          <span className="terminal-completions-label">Tab</span>
          <span>{completions.join("  ·  ")}</span>
        </div>
      )}

      <div className="terminal-suggestions" aria-label="Try a command">
        <span className="terminal-suggestions-label">TRY</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="terminal-chip"
            onClick={() => {
              runCommand(suggestion);
              inputRef.current?.focus();
            }}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
