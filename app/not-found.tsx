import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SubpageShell } from "@/components/subpage-shell";

export default function NotFound() {
  return (
    <SubpageShell className="subpage-notfound">
      <div className="notfound">
        <p className="eyebrow">
          <span className="eyebrow-index">404</span> Page not found
        </p>
        <h1>
          There&rsquo;s no page <em>here.</em>
        </h1>
        <p>
          The address might be wrong, or the page may have moved. No harm done — the board is
          still where you left it.
        </p>
        <div className="notfound-actions">
          <Link className="btn btn-primary" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to the start
          </Link>
          <Link className="btn btn-ghost" href="/atlas">
            Open the Specimen Atlas
          </Link>
        </div>
      </div>
    </SubpageShell>
  );
}
