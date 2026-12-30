import { CalibrationPointer } from "@/components/calibration-pointer";
import { ChapterNext } from "@/components/chapter-next";
import { ChapterRail } from "@/components/chapter-rail";
import { CommandConsole } from "@/components/command-console";
import { Hero } from "@/components/hero";
import { MachineSection } from "@/components/machine-section";
import { NoteSection } from "@/components/note-section";
import { Reveal } from "@/components/reveal";
import { SignalInterstitial } from "@/components/signal-interstitial";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#machine">
        Skip to the machine
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <MachineSection />
        <SignalInterstitial />
        <section
          className="console-section"
          id="console"
          data-chapter="console"
          aria-labelledby="console-title"
        >
          <div className="console-inner">
            <div className="console-grid">
              <Reveal className="console-intro">
                <p className="eyebrow">
                  <span className="eyebrow-index">02</span> THE CONSOLE
                </p>
                <h2 id="console-title">
                  Ask the <em>machine.</em>
                </h2>
                <p className="console-lede">
                  A small, real terminal that lives in this page. Type a command, press
                  Enter, and see what the observatory has to say. Not sure where to start?
                  Try one of these — Tab completes, ↑ recalls history.
                </p>
                <ul className="console-tips">
                  <li>
                    <code>system.scan</code>
                    <span>Overview of the concept machine</span>
                  </li>
                  <li>
                    <code>hardware.inspect</code>
                    <span>Rich specimen cards for all six parts</span>
                  </li>
                  <li>
                    <code>overlord</code>
                    <span>Check — or begin — the Overlord&apos;s Calibration</span>
                  </li>
                  <li>
                    <code>signal</code>
                    <span>Open the Signal Room, chapter by chapter</span>
                  </li>
                </ul>
                <p className="console-fine">
                  This console runs locally in your browser. Nothing is sent anywhere.
                </p>
              </Reveal>
              <Reveal delay={110}>
                <CommandConsole />
              </Reveal>
            </div>
            <ChapterNext
              index="05"
              title="A note from Daniel"
              href="#note"
              blurb="Sealed, stamped, and waiting — one wax seal away."
            />
          </div>
        </section>
        <NoteSection />
        <CalibrationPointer />
      </main>
      <ChapterRail />
      <SiteFooter />
    </>
  );
}
