// Visual styles, part A: entries S01–S15.
export const stylesA = [
  {
    id: "style-minimalism",
    name: "Minimalism",
    kind: "Style",
    aka: "Less-is-more, quiet design",
    image: "style-minimalism.jpg",
    imageType: "live",
    credit: "Live capture: hay.com (31 Dec 2026).",
    definition:
      "Few competing elements, restrained type and colour, and generous space around what remains. Minimal is a discipline of prioritising, not simply an empty page.",
    signature: [
      "Generous whitespace and one focal point",
      "Restrained palette, often paper, stone or monochrome",
      "Small type scale with a single display moment",
      "Content-led photography and precise alignment",
    ],
    bestFor:
      "Product retail, photography, professional services, focused tools — and any page with one thing to say.",
    watchOuts:
      "Removing labels or hiding controls to look cleaner hurts usability; contrast and touch targets still matter. Minimal without strong art direction reads as unfinished.",
    links: [
      { label: "HAY", url: "https://www.hay.com/" },
      { label: "MUJI", url: "https://www.muji.com/" },
      { label: "Aesop", url: "https://www.aesop.com/" },
      {
        label: "Chris Lemke — Minimalism demo",
        url: "https://chrislemke.github.io/website_designs/examples/Minimalism.html",
      },
    ],
    fit: "strong",
    fitNote:
      "The project's warm paper, cobalt spot ink and serif/mono type already sit in a warm-minimal editorial space; borrow spacing discipline, not cold sterility.",
  },
  {
    id: "style-swiss",
    name: "Swiss / International Typographic Style",
    kind: "Style",
    aka: "International Style, grid modernism",
    image: "style-swiss.jpg",
    imageType: "live",
    credit: "Live capture: ecal.ch (31 Dec 2026).",
    definition:
      "Grid-first composition: strict columns, visible alignment, restrained colour and strong sans-serif hierarchy that makes structure obvious.",
    signature: [
      "Visible modular grid and consistent gutters",
      "Flush-left text with asymmetric balance",
      "One or two accent colours on a neutral ground",
      "Objective photography and diagrammatic clarity",
    ],
    bestFor:
      "Institutions, architecture studios, information-rich sites, portfolios and editorial systems.",
    watchOuts:
      "Rigid grids can feel institutional; without expressive type or imagery the result becomes generic corporate modernism.",
    links: [
      { label: "ECAL", url: "https://ecal.ch/en/" },
      { label: "Swissted", url: "https://www.swissted.com/" },
      {
        label: "Chris Lemke — International Typographic Style demo",
        url: "https://chrislemke.github.io/website_designs/examples/International_Typographic_Style.html",
      },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "strong",
    fitNote:
      "Useful scaffolding for the Specimen Atlas plates: numbered modules, visible rules and mono labels are direct Swiss cousins.",
  },
  {
    id: "style-editorial",
    name: "Editorial Design",
    kind: "Style",
    aka: "Magazine-style, publication design",
    image: "style-editorial.jpg",
    imageType: "live",
    credit: "Live capture: thegentlewoman.co.uk (31 Dec 2026).",
    definition:
      "Magazine-like hierarchy: strong headlines, deck copy, deliberate image placement and a rhythm between quick scans and long reads.",
    signature: [
      "Display serif paired with sans or mono metadata",
      "Kicker → headline → deck → body hierarchy",
      "Pull quotes, captions and marginal notes",
      "Flexible multi-column feature layouts",
    ],
    bestFor:
      "Publications, essays, case studies, brand stories, culture sites and long-form documentation.",
    watchOuts:
      "Editorial flourishes can slow task pages; keep CTAs and navigation distinct from article furniture.",
    links: [
      { label: "The Gentlewoman", url: "https://thegentlewoman.co.uk/" },
      { label: "It's Nice That", url: "https://www.itsnicethat.com/" },
      { label: "Kinfolk", url: "https://www.kinfolk.com/" },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "strong",
    fitNote:
      "Closest live reference to the project's manual-as-magazine voice; study hierarchy and pace, not the fashion photography.",
  },
  {
    id: "style-print",
    name: "Print-inspired / Paper-and-ink",
    kind: "Style",
    aka: "Editorial print, stationery web, zine",
    image: "style-print.jpg",
    imageType: "live",
    credit: "Live capture: fieldnotesbrand.com (31 Dec 2026).",
    definition:
      "Web pages that behave like printed matter: uncoated-stock colours, ruled lines, letterpress-style marks, specimen labels and colophon details.",
    signature: [
      "Paper tones, grain and ink black",
      "Rules, crop marks and registration motifs",
      "Monospace metadata with serif display type",
      "Catalogued details: edition, serial, plate numbers",
    ],
    bestFor:
      "Stationery, zines, workshops, cultural institutions, editorial brands and process-led studios.",
    watchOuts:
      "Texture must not hurt legibility or performance; faux-paper effects tip into pastiche without a real typographic system.",
    links: [
      { label: "Field Notes", url: "https://fieldnotesbrand.com/" },
      { label: "Kinfolk", url: "https://www.kinfolk.com/" },
      { label: "Present & Correct", url: "https://www.presentandcorrect.com/" },
      { label: "Letterform Archive", url: "https://letterformarchive.org/" },
    ],
    fit: "strong",
    fitNote:
      "This is the project's home turf — treat Field Notes and Present & Correct as production references for grids, labels and print-feel details.",
  },
  {
    id: "style-brutalism",
    name: "Brutalism / Raw Web",
    kind: "Style",
    aka: "Raw web, anti-design, web brutalism",
    image: "style-brutalism.jpg",
    imageType: "live",
    credit: "Live capture: berkshirehathaway.com (31 Dec 2026).",
    definition:
      "Exposed structure and deliberately plain presentation: default-looking HTML, system fonts, raw links and minimal styling. Distinct from colourful neo-brutalism.",
    signature: [
      "Unstyled or barely styled HTML",
      "System fonts and underlined links",
      "Exposed information architecture",
      "Zero decoration and fast load",
    ],
    bestFor:
      "Experimental publishing, artist pages, documentation, archives and anti-design statements.",
    watchOuts:
      "Raw can read as broken or inaccessible; keyboard focus, contrast and responsive tables still need care.",
    links: [
      { label: "Berkshire Hathaway", url: "https://www.berkshirehathaway.com/" },
      { label: "Brutalist Websites", url: "https://brutalistwebsites.com/" },
      { label: "Space Jam (1996)", url: "https://www.spacejam.com/1996/" },
      { label: "Craigslist — about", url: "https://www.craigslist.org/about/sites" },
    ],
    fit: "adjacent",
    fitNote:
      "A useful stress test and honesty cue; the Console's terminal output nods here, but the manual should keep its typographic care.",
  },
  {
    id: "style-neobrutalism",
    name: "Neo-brutalism",
    kind: "Style",
    aka: "Neubrutalism, neo-brutalist UI",
    image: "style-neobrutalism.jpg",
    imageType: "demo",
    credit: "Style demo via filtercoffee.dev's field guide (screenshot of Neobrutalism.dev).",
    definition:
      "Flat bright fills, thick black outlines and hard offset shadows turn UI components into blunt graphic objects.",
    signature: [
      "2–4 px black outlines",
      "Hard offset shadows with no blur",
      "Saturated flat colour blocks",
      "Chunky grotesk type and loud states",
    ],
    bestFor:
      "Indie tools, creator products, youth brands, events and portfolios that want attitude.",
    watchOuts:
      "High visual noise on dense screens; colour-only states fail accessibility, and the look dates quickly when borrowed without a brand reason.",
    links: [
      { label: "Neobrutalism.dev", url: "https://www.neobrutalism.dev/" },
      { label: "Neobrutalism.com — showcase", url: "https://neobrutalism.com/" },
      { label: "Gumroad", url: "https://gumroad.com/" },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "adjacent",
    fitNote:
      "One loud accent (stamp-like shadows, hard outlines) can sharpen buttons and stamps, but the full look would fight the paper manual.",
  },
  {
    id: "style-glassmorphism",
    name: "Glassmorphism / Liquid Glass",
    kind: "Style",
    aka: "Frosted glass, glass UI, liquid glass",
    image: "style-glassmorphism.jpg",
    imageType: "live",
    credit: "Live capture: Apple Newsroom, Liquid Glass announcement (31 Dec 2026).",
    definition:
      "Translucent panels, background blur, thin highlights and layered depth keep the scene behind visible as part of the interface.",
    signature: [
      "Backdrop blur with saturation boost",
      "1 px light border and inner highlight",
      "Floating bars and modals over imagery",
      "Layered depth with clear foreground text",
    ],
    bestFor:
      "Overlays, media controls, floating navigation, HUD-like moments and technology launches.",
    watchOuts:
      "Contrast varies with whatever passes underneath; blur costs GPU on low-end devices, and glass everywhere makes content look foggy.",
    links: [
      {
        label: "Apple — introducing Liquid Glass",
        url: "https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/",
      },
      {
        label: "Glassmorphism generator (Hype4)",
        url: "https://hype4.academy/tools/glassmorphism-generator",
      },
      {
        label: "One Page Love — glassmorphism collection",
        url: "https://onepagelove.com/style/glassmorphism",
      },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "reference",
    fitNote:
      "Use sparingly in the sealed-note ceremony or HUD overlays; never for the manual's reading surfaces.",
  },
  {
    id: "style-neumorphism",
    name: "Neumorphism",
    kind: "Style",
    aka: "Soft UI, neumorphic design",
    image: "style-neumorphism.jpg",
    imageType: "live",
    credit: "Live capture: neumorphism.io (31 Dec 2026).",
    definition:
      "Soft UI where controls appear extruded from or pressed into one continuous surface using paired light and dark shadows.",
    signature: [
      "Same-colour background and controls",
      "Light top-left plus dark bottom-right shadows",
      "Large radii and low-contrast edges",
      "Pressed/inset state inversion",
    ],
    bestFor:
      "Small focused widgets: calculators, audio panels, toggles and single-purpose demos.",
    watchOuts:
      "Low contrast blurs boundaries and states; it fails WCAG and breaks down on dense forms or theme switches.",
    links: [
      { label: "Neumorphism.io", url: "https://neumorphism.io/" },
      { label: "Remember Style — neumorphism", url: "https://remember.style/neumorphism" },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "reference",
    fitNote:
      "A cautionary reference for tactile controls; the Calibration dials can suggest physicality with borders and shadow without low-contrast softness.",
  },
  {
    id: "style-claymorphism",
    name: "Claymorphism",
    kind: "Style",
    aka: "Clay UI, puffy 3D cards",
    image: "style-claymorphism.jpg",
    imageType: "demo",
    credit: "Style demo via filtercoffee.dev's field guide (Wagner's clay reference).",
    definition:
      "Puffy, toy-like 3D cards with rounded forms, inner highlights and soft shadows, usually in pastel palettes.",
    signature: [
      "Large radii and inflated silhouettes",
      "Inner plus outer soft shadows",
      "Pastel gradients and rounded display type",
      "Friendly iconography and toy physics",
    ],
    bestFor: "Learning products, kids' apps, playful consumer tools and onboarding.",
    watchOuts:
      "Inflated cards waste space on dense screens; excessive softness can hurt affordance and readability.",
    links: [
      {
        label: "Wagner — clay reference",
        url: "https://agencewagner.com/webdesigns/examples/Claymorphism.html",
      },
      {
        label: "GODRICH — claymorphism landing",
        url: "https://godrichstory.com/en/posts/claymorphism-landing/",
      },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
      { label: "Minick Studio — styles", url: "https://minick.studio/styles" },
    ],
    fit: "reference",
    fitNote:
      "Opposite of the manual's ink-and-paper language, but useful for playful microcopy moments or kids' workshop material.",
  },
  {
    id: "style-bento",
    name: "Bento Grid",
    kind: "Style",
    aka: "Bento box layout, modular card composition",
    image: "style-bento.jpg",
    imageType: "demo",
    credit: "Style demo via filtercoffee.dev's field guide (Chris Lemke's bento reference).",
    definition:
      "Differently sized rectangular cards organise content into a modular, scannable composition. A layout technique that can carry any aesthetic.",
    signature: [
      "Two to six cards of unequal span",
      "One hero card with supporting tiles",
      "Consistent gutters and corner radii",
      "Each tile carries one idea or proof point",
    ],
    bestFor:
      "Feature overviews, SaaS homepages, portfolios and summary dashboards.",
    watchOuts:
      "Sizing by pattern rather than priority confuses hierarchy; too many tiny cards turn into noise on mobile.",
    links: [
      { label: "Apple — Mac mini", url: "https://www.apple.com/mac-mini/" },
      { label: "Linear", url: "https://linear.app/" },
      {
        label: "Chris Lemke — Bento Grid demo",
        url: "https://chrislemke.github.io/website_designs/examples/Bento_Grid.html",
      },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "strong",
    fitNote:
      "Ideal for the Specimen Atlas overview and homepage chapter map: one dominant plate plus smaller specimen tiles.",
  },
  {
    id: "style-flat-material",
    name: "Flat Design / Material Design",
    kind: "Style",
    aka: "Material 3, flat UI, design systems",
    image: "style-flat-material.jpg",
    imageType: "live",
    credit: "Live capture: m3.material.io (31 Dec 2026).",
    definition:
      "Simple shapes, solid colour and typographic hierarchy with little simulated depth; Google's Material system adds elevation, motion and reusable components.",
    signature: [
      "Solid fills and clear iconography",
      "Elevation or tonal surfaces instead of bevels",
      "Spacing and type tokens",
      "Purposeful transitions",
    ],
    bestFor:
      "Everyday apps, services, design systems and large multi-screen products.",
    watchOuts:
      "Generic Material styling erases brand character; elevation without purpose and default motion can feel template-like.",
    links: [
      { label: "Material Design 3", url: "https://m3.material.io/" },
      { label: "IBM Carbon Design System", url: "https://carbondesignsystem.com/" },
      { label: "Atlassian Design System", url: "https://atlassian.design/" },
      { label: "GOV.UK Design System", url: "https://design-system.service.gov.uk/" },
    ],
    fit: "adjacent",
    fitNote:
      "Borrow the token discipline and state clarity for the Console, not its visual skin.",
  },
  {
    id: "style-dark-tech",
    name: "Dark Tech / Aurora Gradients",
    kind: "Style",
    aka: "Dark mode SaaS, glowing gradient tech",
    image: "style-dark-tech.jpg",
    imageType: "live",
    credit: "Live capture: linear.app (31 Dec 2026).",
    definition:
      "Near-black canvases, luminous gradients, product UI screenshots and crisp sans/mono typography — the default look of modern software and AI brands.",
    signature: [
      "Black or charcoal base with neon or aurora glow",
      "Product screenshot as hero",
      "Tight sans headings with mono data",
      "Glow lines, grids and glassy cards",
    ],
    bestFor:
      "Developer tools, SaaS, AI products, fintech and product launches.",
    watchOuts:
      "Aurora gradients are now generic; dark-body contrast and OLED smearing need checking, and every launch starts to look identical.",
    links: [
      { label: "Linear", url: "https://linear.app/" },
      { label: "Vercel", url: "https://vercel.com/" },
      { label: "Raycast", url: "https://www.raycast.com/" },
      { label: "Mistral AI", url: "https://mistral.ai/" },
    ],
    fit: "adjacent",
    fitNote:
      "The site already reserves dark ink for 3D stages and the Console; use this as a contrast panel, not the default page tone.",
  },
  {
    id: "style-luxury",
    name: "Luxury & Quiet Luxury",
    kind: "Style",
    aka: "Luxury minimalism, premium editorial",
    image: "style-luxury.jpg",
    imageType: "live",
    credit: "Live capture: aman.com (31 Dec 2026).",
    definition:
      "Carefully composed display type, generous spacing, restrained palettes and high-production photography that signal craft and patience.",
    signature: [
      "Elegant serif or refined display proportions",
      "Wide margins and slow pacing",
      "Limited palette: cream, stone, black",
      "Full-bleed campaign imagery",
    ],
    bestFor:
      "Hotels, jewellery, fashion, premium property, fine dining and flagship brands.",
    watchOuts:
      "Pacing can hide practical information; borrowed luxury cues without real product quality feel pretentious and heavy on assets.",
    links: [
      { label: "Aman", url: "https://www.aman.com/" },
      { label: "Dior", url: "https://www.dior.com/" },
      { label: "The Row", url: "https://www.therow.com/" },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "adjacent",
    fitNote:
      "Instrument Serif already carries quiet-luxury poise; keep the warmth of the workshop manual, not the aloofness of a hotel site.",
  },
  {
    id: "style-maximalism",
    name: "Maximalism",
    kind: "Style",
    aka: "More-is-more, layered maximalism",
    image: "style-maximalism.jpg",
    imageType: "demo",
    credit: "Style demo via filtercoffee.dev's field guide (Chris Lemke's maximalism reference).",
    definition:
      "Dense, abundant compositions: layered imagery, loud colour, expressive type and a willingness to fill the page with personality.",
    signature: [
      "Overlapping layers and collage",
      "Many typefaces and colours in deliberate conflict",
      "All-over pattern and motion",
      "Hidden corners to explore",
    ],
    bestFor:
      "Entertainment, culture, music, expressive campaigns and old-web tributes.",
    watchOuts:
      "Navigation and CTAs get buried; performance and accessibility suffer fast, and the site becomes hard to maintain.",
    links: [
      { label: "Cameron's World", url: "https://www.cameronsworld.net/" },
      { label: "LINGsCARS Museum", url: "https://museum.lingscars.com/" },
      { label: "Oatly", url: "https://www.oatly.com/" },
      {
        label: "Chris Lemke — Maximalism demo",
        url: "https://chrislemke.github.io/website_designs/examples/Maximalism.html",
      },
    ],
    fit: "reference",
    fitNote:
      "Study its energy for the zine collage layer, but keep the manual's navigation and body copy calm.",
  },
  {
    id: "style-scrapbook",
    name: "Scrapbook / Collage",
    kind: "Style",
    aka: "Digital scrapbooking, collage web",
    image: "style-scrapbook.jpg",
    imageType: "demo",
    credit: "Style demo via filtercoffee.dev's field guide (Scrapbook component showcase).",
    definition:
      "Layered paper, cut-out photos, tape, stickers and handwritten notes arranged like an album assembled by a person.",
    signature: [
      "Rotated photos with torn edges",
      "Tape, staples, doodles and stamps",
      "Mixed type: handwriting plus labels",
      "Warm paper background",
    ],
    bestFor:
      "Personal stories, weddings, travel journals, community archives and process scrapbooks.",
    watchOuts:
      "Decoration can bury navigation; real photos and good cropping matter more than filters, and motion should stay subtle.",
    links: [
      { label: "Plank Scrapbook", url: "https://plank-scrapbook.webflow.io/" },
      {
        label: "Chris Lemke — Scrapbook demo",
        url: "https://chrislemke.github.io/website_designs/examples/Scrapbook.html",
      },
      {
        label: "SESSIONS — 2026 web design trends",
        url: "https://www.sessions.edu/notes-on-design/top-web-design-trends/",
      },
      {
        label: "filtercoffee.dev — field guide to styles",
        url: "https://filtercoffee.dev/blog/a-field-guide-to-web-design-styles",
      },
    ],
    fit: "strong",
    fitNote:
      "A direct cousin of the making-of Logbook and sealed note; use taped photos and stamps as moments, not page-wide templates.",
  },
];
