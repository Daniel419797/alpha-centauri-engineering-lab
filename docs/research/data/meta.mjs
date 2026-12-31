// Front matter, methodology and source notes for the illustrated catalogue.
export const meta = {
  title: "Website design types",
  subtitle:
    "An illustrated field catalogue of visual styles, layout patterns and website purposes",
  date: "31 December 2026",
  captured: "31 December 2026",
  viewport: "1440 × 900 desktop captures (DPR 1), saved at up to 1280 px wide",
  intro:
    "Seventy-nine illustrated entries in three families: visual styles (how a site looks and feels), layout patterns (how a page is arranged) and website purposes (what the site is for). Every entry has a unique local reference image, a plain-language definition, signature moves, where it earns its keep, where it goes wrong, and live links to study.",
  howTo:
    "Treat style, layout and purpose as three separate decisions. Pick the purpose from the job the site must do, pick one structural layout that makes that job obvious, then pick one visual style (or a single restrained expressive layer) that fits the audience. Two or three sharp references beat twenty vague ones: when you brief a direction, name the specific move you want from each reference — the grid, the pacing, the label system — rather than sending the whole moodboard.",
  taxonomyNote:
    "Labels overlap on purpose. Bento is both a layout technique and a recognisable style; editorial is a visual approach and a publishing purpose; Swiss and print-inspired share grid DNA. The family a label sits in here is the most useful way to use it, not a claim that the categories are mutually exclusive.",
  projectNote:
    "This project is a paper-and-ink workshop manual with Instrument Serif, Manrope and JetBrains Mono, warm paper, ink, cobalt spot ink and vermilion stamps. Entries marked “Fits this project” are the shortest route to sharpening that direction without turning the manual into a different site; “Adjacent” entries offer a borrowable move; “Reference only” entries are worth understanding but would fight the concept.",
  creditNote:
    "Live captures were taken for internal design research on 31 December 2026 at 1440 × 900. Style-demo captures were taken from filtercoffee.dev’s field guide (published 4 October 2026); layout example captures come from Ploy’s layout guide (published 29 September 2026). Every design, screenshot and trademark remains the property of its creator. Sites change and some refuse automated capture; where a live page is behind a challenge or has moved, the entry relies on a curated demo or an alternate link. Verify a live site before citing it as current.",
  linkCheckNote:
    "Links were checked automatically on 31 December 2026. Sites that answer 403, 429 or a bot challenge are marked “bot-walled”; that usually means the site is healthy but asks browsers for a real session. Entries also list a filtercoffee.dev or Ploy source or a stable demo where a primary site is unreliable.",
  families: [
    {
      key: "Style",
      title: "Visual styles",
      kicker: "How it looks and feels",
      blurb:
        "A visual language layered on top of structure: type, colour, texture, imagery, depth and motion. Pick one as the dominant voice and at most one as an accent.",
    },
    {
      key: "Layout",
      title: "Layout patterns",
      kicker: "How the page is arranged",
      blurb:
        "Structural decisions: what sits next to what, what the first screen promises and how the page folds down to a phone. Layout is chosen from the job, not from the moodboard.",
    },
    {
      key: "Purpose",
      title: "Website purposes",
      kicker: "What the site is for",
      blurb:
        "Industry and intent archetypes: what the visitor came to do, what proof they need and which commodities (pricing, booking, search, trust) are non-negotiable.",
    },
  ],
  fitLabels: {
    strong: "Fits this project",
    adjacent: "Adjacent",
    reference: "Reference only",
  },
  shortlist: [
    {
      ids: ["style-editorial", "style-print", "style-swiss", "style-wabi-sabi", "style-scrapbook", "style-sketch"],
      note:
        "The manual’s home turf: magazine hierarchy, print-influenced detail, Swiss labelling, wabi-sabi restraint, scrapbook moments and sketch annotations.",
    },
    {
      ids: ["layout-05-hero-above-product", "layout-13-magazine", "layout-10-sidebar-content", "layout-07-mixed-card-grid", "layout-12-two-up-offer", "layout-01-centred"],
      note:
        "Structure for the pages already promised: artifact-first hero, issue-style chapter covers, chapter rail + body, atlas index, two-path choice, and single-action moments like the sealed note.",
    },
    {
      ids: ["purpose-09-docs", "purpose-23-architecture", "purpose-26-blog", "purpose-18-government", "purpose-22-realestate"],
      note:
        "Useful purpose references: small-wiki rhythm for the Atlas, project-index discipline for specimens, essay pacing for the Logbook, and GOV.UK-grade clarity for the Console and Calibration.",
    },
  ],
  sources: [
    {
      title: "filtercoffee.dev — A field guide to web design styles",
      url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      date: "4 October 2026",
      note:
        "Taxonomy anchor for 22 named visual styles, each with a demo and “when to use” guidance; also supplied the 22 style-demo screenshots and the guidance to choose one structural approach plus one expressive layer.",
    },
    {
      title: "Ploy — 12 proven website layouts (with examples)",
      url: "https://ploy.ai/blog/website-layout-examples",
      date: "29 September 2026",
      note:
        "Taxonomy anchor for 12 layout patterns, their mobile collapse behaviour and the rules (one primary action per screen, no horizontal scroll at 390 px, deliberate stacking). Supplied the 12 layout example screenshots.",
    },
    {
      title: "Saheer — 15 types of website design and layouts with examples",
      url: "https://saheer.online/insights/types-of-website-design",
      date: "19 November 2026",
      note:
        "Helpful framing that separates visual style, website type, site structure, layout approach and technique; informed the three-family split used here.",
    },
    {
      title: "Wix Blog — 28 types of websites (with examples)",
      url: "https://www.wix.com/blog/types-of-websites",
      date: "2026",
      note:
        "Broad purpose list used to cross-check that no common industry archetype was missed (business, portfolio, ecommerce, education, nonprofit, events, and so on).",
    },
    {
      title: "Sessions — top web design trends",
      url: "https://www.sessions.edu/notes-on-design/top-web-design-trends/",
      date: "2026",
      note:
        "Current-trend cross-check for 2026 (expressive type, scrapbook and tactile texture, bento, AI-era polish and reaction against it).",
    },
    {
      title: "Minick Studio — styles",
      url: "https://minick.studio/styles",
      date: "2026",
      note: "Independent style vocabulary cross-check and extra live examples.",
    },
    {
      title: "Better Design — website layout",
      url: "https://better-design.com/blog/website-layout",
      date: "2026",
      note: "Secondary layout reference and mobile-stacking sanity check.",
    },
    {
      title: "Candid Tools — 22 web design styles",
      url: "https://candidtools.com/blog/web-design-styles",
      date: "2026",
      note: "Cross-check for style names and definitions.",
    },
  ],
  galleries: [
    { label: "Awwwards", url: "https://www.awwwards.com/" },
    { label: "Land-book", url: "https://land-book.com/" },
    { label: "Lapa Ninja", url: "https://www.lapa.ninja/" },
    { label: "SiteInspire", url: "https://www.siteinspire.com/" },
    { label: "One Page Love", url: "https://onepagelove.com/" },
    { label: "Recent", url: "https://recent.design/" },
    { label: "Mobbin", url: "https://mobbin.com/" },
    { label: "Dribbble", url: "https://dribbble.com/" },
    { label: "Behance", url: "https://www.behance.net/" },
    { label: "Made in Webflow", url: "https://webflow.com/made-in-webflow" },
    { label: "Typewolf", url: "https://www.typewolf.com/" },
    { label: "Godly", url: "https://godly.website/" },
    { label: "Httpster", url: "https://httpster.net/" },
    { label: "Minimal Gallery", url: "https://minimal.gallery/" },
    { label: "Site of the Day", url: "https://www.awwwards.com/websites/sites_of_the_day/" },
  ],
  method: [
    "Collected candidate styles, layouts, purposes and live examples from the sources above (October–December 2026).",
    "Selected 79 distinct entries with no shared reference image, ensuring each concept has an example that actually shows it.",
    "Captured live sites with Playwright at 1440 × 900 using bundled Chromium (reproducible via capture-references.mjs); bot walls, timeouts and broken captures were rejected and replaced.",
    "Downloaded curated style-demo images (filtercoffee.dev guide) and layout examples (Ploy guide) with attribution where live captures were unreliable or a demo showed the style more purely.",
    "Resized images to at most 1280 px wide and re-encoded as progressive JPEG (quality 82).",
    "Checked every outbound link automatically, marking bot-walled responses rather than deleting useful references; wrote definitions, signature moves, best-for, watch-outs and project-fit notes by hand.",
  ],
  exclusions: [
    "Pure technique entries (GSAP scrollytelling, parallax, parallax WebGL, dark mode toggles, cookie-consent patterns) are techniques rather than styles, layouts or purposes; several are visible in the examples but are not separate entries.",
    "Aesop, Dribbble and a few bot-walled or timed-out live captures were replaced with clean alternatives; no “Press space to play” or blank captures are used.",
    "No AI-generated imagery is used anywhere in the catalogue; every image is a screenshot of a real website or demo.",
  ],
};
