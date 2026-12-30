"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const GITHUB_URL = "https://github.com/agadiajeffrey12";

const NAV_LINKS = [
  { href: "/#machine", label: "The Machine", key: "machine" },
  { href: "/signal", label: "Signal Room", key: "signal" },
  { href: "/atlas", label: "Specimen Atlas", key: "atlas" },
  { href: "/#console", label: "Console", key: "console" },
  { href: "/#note", label: "The Note", key: "note" },
] as const;

function isRouteActive(key: (typeof NAV_LINKS)[number]["key"], pathname: string | null): boolean {
  if (!pathname) return false;
  if (key === "signal") return pathname === "/signal";
  if (key === "atlas") return pathname.startsWith("/atlas");
  return false;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="scroll-progress" aria-hidden="true" />
      <Link className="wordmark" href="/" aria-label="Alpha Centauri — home">
        <span className="wordmark-alpha" aria-hidden="true">
          α
        </span>
        <span className="wordmark-text">
          ALPHA CENTAURI
          <small>ENGINEERING DIVISION</small>
        </span>
      </Link>

      <nav className="site-nav" aria-label="Main navigation">
        {NAV_LINKS.map((link) => {
          const active = isRouteActive(link.key, pathname);
          return (
            <Link
              key={link.key}
              href={link.href}
              className={active ? "is-current" : undefined}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
        <a className="nav-github" href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </nav>

      <div className="nav-mobile-actions">
        <a className="nav-github nav-github-compact" href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              aria-current={isRouteActive(link.key, pathname) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/overlord" onClick={() => setMenuOpen(false)}>
            The Calibration
          </Link>
          <Link href="/logbook" onClick={() => setMenuOpen(false)}>
            The Logbook
          </Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
            GitHub
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </nav>
      )}
    </header>
  );
}
