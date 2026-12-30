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
  title: "Alpha Centauri — A Christmas Gift for Jeffrey",
  description:
    "An interactive engineering observatory built for Jeffrey Agadia, the Schema Overlord: explore a concept motherboard in real 3D, follow a simulated signal, turn the Specimen Atlas, try the console, read Daniel's note and earn the printable certificate.",
  applicationName: "Alpha Centauri // Engineering Division",
  authors: [{ name: "Daniel" }],
  keywords: ["Alpha Centauri", "engineering", "3D", "motherboard", "Christmas gift"],
  openGraph: {
    title: "Alpha Centauri — A Christmas Gift for Jeffrey",
    description:
      "A small observatory for a systems mind. Turn the machine, open the note, stay curious.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
