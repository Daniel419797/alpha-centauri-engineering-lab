import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SubpageShell } from "@/components/subpage-shell";

export default function NotFound() {
  return (
    <SubpageShell className="subpage-notfound">
      <div className="notfound">
        <p className="eyebrow">
          <span className="eyebrow-index">404</span> LOST IN THE DARK
        </p>
        <h1>
          This trace goes <em>nowhere.</em>
        </h1>
        <p>
          The plate or page you were looking for is not on this board. The signal still has a home
          — head back to the observatory and follow it.
        </p>
        <div className="notfound-actions">
          <Link className="btn btn-primary" href="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to the observatory
          </Link>
          <Link className="btn btn-ghost" href="/atlas">
            Turn the Specimen Atlas
          </Link>
        </div>
      </div>
    </SubpageShell>
  );
}
