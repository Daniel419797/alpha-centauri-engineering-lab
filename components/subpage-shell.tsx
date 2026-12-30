import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

/**
 * Shared frame for the observatory's subpages: skip link, persistent header,
 * main landmark and the colophon footer. The homepage composes its own
 * chapter rail and sections and does not use this shell.
 */
export function SubpageShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className={`subpage ${className ?? ""}`.trim()}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
