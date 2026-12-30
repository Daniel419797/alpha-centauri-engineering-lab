import { ArrowRight } from "lucide-react";
import Link from "next/link";

type ChapterNextProps = {
  index: string;
  title: string;
  href: string;
  blurb?: string;
  kicker?: string;
};

/** A quiet full-width hand-off from one chapter to the next. */
export function ChapterNext({ index, title, href, blurb, kicker = "Next chapter" }: ChapterNextProps) {
  return (
    <div className="chapter-next">
      <p className="chapter-next-kicker">
        {kicker} <span aria-hidden="true">·</span> {index}
      </p>
      <Link className="chapter-next-link" href={href}>
        <span className="chapter-next-copy">
          <span className="chapter-next-title">{title}</span>
          {blurb && <span className="chapter-next-blurb">{blurb}</span>}
        </span>
        <span className="chapter-next-arrow" aria-hidden="true">
          <ArrowRight size={18} />
        </span>
      </Link>
    </div>
  );
}
