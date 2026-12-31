import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({
  src: [
    { path: "./fonts/instrument-serif-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const sans = localFont({
  src: "./fonts/manrope-var.woff2",
  weight: "400 800",
  variable: "--font-manrope",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "sans-serif"],
});

const mono = localFont({
  src: "./fonts/jetbrains-mono-var.woff2",
  weight: "400 700",
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "Consolas", "monospace"],
});

export const metadata: Metadata = {
  title: "Alpha Centauri — A Christmas gift for Jeffrey",
  description:
    "A Christmas gift from Daniel to Jeffrey Agadia: a concept motherboard you can turn and take apart, a small console, a signal to follow, six specimen plates and a sealed note.",
  applicationName: "Alpha Centauri · Engineering Division",
  authors: [{ name: "Daniel" }],
  keywords: ["Alpha Centauri", "engineering", "3D", "motherboard", "Christmas gift"],
  openGraph: {
    title: "Alpha Centauri — A Christmas gift for Jeffrey",
    description:
      "A small workshop on the internet, built for Jeffrey Agadia — Schema Overlord. Christmas 2026.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f4efe2",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
