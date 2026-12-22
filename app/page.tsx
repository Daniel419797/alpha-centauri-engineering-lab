"use client";
import { ArchitectureLab } from "@/components/architecture-lab";
import { CommandConsole } from "@/components/command-console";
import { useState } from "react";

export default function Home() {
  const [noteOpen, setNoteOpen] = useState(false);
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Alpha Centauri home"><span>α</span> ALPHA CENTAURI</a>
        <nav aria-label="Main navigation">
          <a href="#systems">Systems</a>
          <a href="#console">Console</a>
          <a href="#note">A note</a>
        </nav>
        <a className="github-link" href="https://github.com/agadiajeffrey12" target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">JEFFREY AGADIA · SOFTWARE ENGINEER</p>
          <h1>Alpha<br/><span>Centauri.</span></h1>
          <div className="identity-line"><span className="status-mark"/> SCHEMA OVERLORD</div>
        </div>
        <div className="chip-art" aria-hidden="true">
          <div className="chip-outer"><div className="chip-inner"><span>α</span><small>AC / 01</small></div></div>
          <div className="chip-caption">SYSTEMS / SOFTWARE / HARDWARE</div>
        </div>
        <div className="hero-foot"><span>JEFFREY AGADIA</span><span>ENGINEERING, WITH INTENT.</span></div>
      </section>

      <section className="systems-section" id="systems">
        <div className="section-heading"><h2>Explore the machine</h2><p>Select a component.</p></div>
        <ArchitectureLab />
      </section>

      <section className="console-section" id="console">
        <div className="section-heading"><h2>Command line</h2><p>A small environment. A few hidden details.</p></div>
        <CommandConsole />
      </section>

      <section className="note-section" id="note">
        <div><p className="eyebrow">FROM DANIEL, TO JEFFREY</p><h2>One for the<br/>curious mind.</h2></div>
        <button className="note-trigger" onClick={() => setNoteOpen(true)}>Read the note <span>↗</span></button>
      </section>

      <footer className="site-footer"><a className="wordmark" href="#"><span>α</span> ALPHA CENTAURI</a><span>Made by Daniel · Christmas 2026</span></footer>

      {noteOpen && <div className="note-backdrop" role="presentation" onClick={() => setNoteOpen(false)}>
        <article className="note-modal" role="dialog" aria-modal="true" aria-labelledby="note-title" onClick={e => e.stopPropagation()}>
          <button className="note-close" onClick={() => setNoteOpen(false)} aria-label="Close note">×</button>
          <p className="eyebrow">CHRISTMAS · 25 DECEMBER 2026</p>
          <h2 id="note-title">Jeffrey,</h2>
          <p>Merry Christmas, bro.</p>
          <p>I wanted to make you something different — a little corner of the internet shaped around the things you enjoy: engineering, systems, and understanding how things work beneath the surface.</p>
          <p>Keep questioning things. Keep building. Keep pushing beyond what is ordinary. I hope the coming year brings you bigger problems to solve, better ideas to explore, and the opportunity to bring them to life.</p>
          <p className="note-sign">— Daniel</p>
        </article>
      </div>}
    </main>
  );
}
