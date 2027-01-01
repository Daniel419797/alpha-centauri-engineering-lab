import { CalibrationPointer } from "@/components/calibration-pointer";
import { ChapterNext } from "@/components/chapter-next";
import { CommandConsole } from "@/components/command-console";
import { NoteSection } from "@/components/note-section";
import { Reveal } from "@/components/reveal";
import { SignalInterstitial } from "@/components/signal-interstitial";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WorkshopExperience } from "@/components/workshop-experience";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#machine">
        Skip to the machine
      </a>
      <SiteHeader />
      <main>
        <WorkshopExperience>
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
                    <span className="eyebrow-index">05</span> The console
                  </p>
                  <h2 id="console-title">
                    A terminal for <em>this page.</em>
                  </h2>
                  <p className="console-lede">
                    A little terminal that lives right here in the page. It knows a handful of
                    commands about your machine and your gift. Type one below, or press Tab to
                    finish a word and the up arrow to bring back what you typed before.
                  </p>
                  <ul className="console-tips">
                    <li>
                      <code>system.scan</code>
                      <span>What&rsquo;s on the board</span>
                    </li>
                    <li>
                      <code>hardware.inspect</code>
                      <span>Notes on all six parts</span>
                    </li>
                    <li>
                      <code>overlord</code>
                      <span>How your certificate is coming along</span>
                    </li>
                    <li>
                      <code>signal</code>
                      <span>Open the Signal Room</span>
                    </li>
                  </ul>
                  <p className="console-fine">
                    Everything stays in this tab. Nothing is sent anywhere.
                  </p>
                </Reveal>
                <Reveal delay={110}>
                  <CommandConsole />
                </Reveal>
              </div>
              <ChapterNext
                index="06"
                title="A note from Daniel"
                href="#note"
                blurb="A letter I wrote for you, sealed in wax."
              />
            </div>
          </section>
          <NoteSection />
          <CalibrationPointer />
        </WorkshopExperience>
      </main>
      <SiteFooter />
    </>
  );
}
