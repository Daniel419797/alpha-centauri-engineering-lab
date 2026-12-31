// Layout patterns: L01–L13.
// L01–L12 images are from Ploy's 2026 layout guide (1440x900 desktop examples);
// L13 is a live Kinfolk capture.
export const layouts = [
  {
    id: "layout-01-centred",
    name: "Centred Single Column",
    kind: "Layout",
    aka: "Hero-centred, one-column landing",
    image: "layout-01-centred.jpg",
    imageType: "example",
    credit: "Example screenshot: Raycast homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "One narrow centre column with headline, supporting line and one primary action; artwork sits behind or below rather than beside.",
    signature: [
      "Single centred axis",
      "One CTA above the fold",
      "Roughly 65–75 characters reading width",
      "Stacks unchanged on mobile",
    ],
    bestFor:
      "One message, one action: launches, waitlists, sign-ups and single-product pitches.",
    watchOuts:
      "No room for a second message; a second audience or product gets pushed below the fold.",
    links: [
      { label: "Raycast", url: "https://www.raycast.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "strong",
    fitNote:
      "The sealed-note landing and Calibration invitation can each use this focus; keep the rest of the manual multi-section.",
  },
  {
    id: "layout-02-signup-hero",
    name: "Centred Signup-in-Hero",
    kind: "Layout",
    aka: "Product-led signup hero",
    image: "layout-02-signup-hero.jpg",
    imageType: "example",
    credit: "Example screenshot: Asana product page, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "Centred column where a real signup form (single sign-on plus email) replaces the single button inside the hero.",
    signature: [
      "Form embedded in the hero",
      "SSO buttons first, email second",
      "One visible value proposition",
      "Trust proof just below the form",
    ],
    bestFor:
      "Product-led signup where the shortest path is into the product itself.",
    watchOuts:
      "Long forms push proof below the fold; never ask for fields you can collect later.",
    links: [
      { label: "Asana — product", url: "https://asana.com/product" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "reference",
    fitNote:
      "Not applicable: the manual has no account system. Study only the compact call-and-response block.",
  },
  {
    id: "layout-03-split-hero",
    name: "Split Hero",
    kind: "Layout",
    aka: "Two-column hero, copy plus product",
    image: "layout-03-split-hero.jpg",
    imageType: "example",
    credit: "Example screenshot: Brex homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "Two columns: copy and CTA on one side, a real product photo or screenshot on the other, often bleeding off the edge.",
    signature: [
      "Copy left, product right (or mirrored)",
      "Shared baseline across both halves",
      "Image bleeds to the viewport edge",
      "Stacks copy-first on mobile",
    ],
    bestFor:
      "Products you can photograph or show in a real UI; conversion-led landing pages.",
    watchOuts:
      "Stock photos that prove nothing waste the space; on mobile the image must come after the headline.",
    links: [
      { label: "Brex", url: "https://www.brex.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "strong",
    fitNote:
      "Good for pairing a specimen render with its field note; reverse the split on alternating rows to create rhythm.",
  },
  {
    id: "layout-04-full-bleed",
    name: "Full-bleed Media Hero",
    kind: "Layout",
    aka: "Full-screen image hero, cinematic hero",
    image: "layout-04-full-bleed.jpg",
    imageType: "example",
    credit: "Example screenshot: Mercury homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "A single image or video fills the viewport with text overlaid; mood carries the first screen.",
    signature: [
      "Edge-to-edge visual",
      "Centred or lower-left text overlay",
      "Dark scrim for legibility",
      "Tight art direction per breakpoint",
    ],
    bestFor:
      "Brands where feeling is the differentiator: travel, fashion, hospitality and launches.",
    watchOuts:
      "Text contrast is never free; images are heavy and mobile crops can lose the subject.",
    links: [
      { label: "Mercury", url: "https://mercury.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "adjacent",
    fitNote:
      "The homepage's 3D stage already acts as a full-bleed hero; use this reference for scrim treatment and copy placement.",
  },
  {
    id: "layout-05-hero-above-product",
    name: "Hero Above Product",
    kind: "Layout",
    aka: "Headline plus wide UI shot",
    image: "layout-05-hero-above-product.jpg",
    imageType: "example",
    credit: "Example screenshot: Linear homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "Headline and one supporting line across the top, then a wide product screenshot below at nearly full width. Two rows, not two columns.",
    signature: [
      "Copy top-left or centred",
      "Wide UI screenshot below",
      "Screenshot cropped rather than shrunk on mobile",
      "Feature proof follows",
    ],
    bestFor: "Software where the interface is the sales argument.",
    watchOuts:
      "Screenshots must stay legible at 1440 px and still make sense cropped on phones.",
    links: [
      { label: "Linear", url: "https://linear.app/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Ploy — Linear landing page breakdown", url: "https://ploy.ai/blog/linear-landing-page-breakdown" },
    ],
    fit: "strong",
    fitNote:
      "Directly applicable to presenting the 3D workbench and Console: headline, then let the live artifact take the full width.",
  },
  {
    id: "layout-06-three-column",
    name: "Three-column Row",
    kind: "Layout",
    aka: "Three-up feature row, three pillars",
    image: "layout-06-three-column.jpg",
    imageType: "example",
    credit: "Example screenshot: Supabase homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "Three equal cards or columns under the hero, each with a small diagram or icon, a name and a couple of lines of copy.",
    signature: [
      "Equal thirds on one baseline",
      "Three items maximum for comparison",
      "Icon or diagram plus title and short text",
      "Stacks in priority order on mobile",
    ],
    bestFor: "Three products, three steps or three pillars of equal weight.",
    watchOuts:
      "Four or more columns squeeze copy into wallpaper; six features need grouping or tabs.",
    links: [
      { label: "Supabase", url: "https://supabase.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "strong",
    fitNote:
      "Matches the manual's chapter triads (Signal / Atlas / Calibration) and works as a three-up specimen summary.",
  },
  {
    id: "layout-07-mixed-card-grid",
    name: "Mixed-size Card Grid",
    kind: "Layout",
    aka: "Unequal card grid, bento-style catalogue",
    image: "layout-07-mixed-card-grid.jpg",
    imageType: "example",
    credit: "Example screenshot: Notion Templates, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "A grid of deliberately unequal cells: one wide feature card plus narrower standard cards, signalling importance through size.",
    signature: [
      "One double-width feature cell per row",
      "Standard cards share one size",
      "Illustration or portrait inside each cell",
      "Becomes a ranked single column on mobile",
    ],
    bestFor:
      "Mixed catalogues: templates, resources, case studies and product families.",
    watchOuts:
      "Random sizes look like bugs; stick to two sizes and preserve reading order on mobile.",
    links: [
      { label: "Notion Templates", url: "https://www.notion.com/templates" },
      { label: "Apple — Mac mini", url: "https://www.apple.com/mac-mini/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
    ],
    fit: "strong",
    fitNote:
      "Ideal for the Specimen Atlas landing: one featured plate at double width, other plates in a steady grid.",
  },
  {
    id: "layout-08-tabbed-panel",
    name: "Tabbed Panel",
    kind: "Layout",
    aka: "Feature tabs, segmented panel",
    image: "layout-08-tabbed-panel.jpg",
    imageType: "example",
    credit: "Example screenshot: Amplitude homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "One panel below the hero with tabs across the top; each tab swaps copy and screenshot without leaving the page.",
    signature: [
      "Tabs as parallel choices",
      "Fixed panel height to avoid jumps",
      "First tab carries the primary message",
      "Tabs scroll horizontally on mobile",
    ],
    bestFor:
      "Platforms with several distinct capabilities where a visitor cares about one.",
    watchOuts:
      "Content behind tab two is invisible to skimmers; never hide the core message there.",
    links: [
      { label: "Amplitude", url: "https://amplitude.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "WAI-ARIA — tabs pattern", url: "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/" },
    ],
    fit: "adjacent",
    fitNote:
      "Useful for a compact Specimen Atlas selector on mobile or a workbench legend; keep all panels in the DOM for search.",
  },
  {
    id: "layout-09-directory-filters",
    name: "Directory with Filters",
    kind: "Layout",
    aka: "Faceted directory, filter rail plus results",
    image: "layout-09-directory-filters.jpg",
    imageType: "example",
    credit: "Example screenshot: Zapier Apps directory, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "A narrow filter column (or chip row) beside a wider results area, often with search and category tiles above.",
    signature: [
      "Search plus faceted filters",
      "Result cards or rows with scannable metadata",
      "Filters collapse to chips or a drawer on mobile",
      "Each item has a real page",
    ],
    bestFor:
      "Large catalogues: integrations, templates, apps, partners and listings.",
    watchOuts:
      "Filters on a 20-item list are friction; hide the wrong facets and users get lost.",
    links: [
      { label: "Zapier — apps directory", url: "https://zapier.com/apps" },
      { label: "Awwwards", url: "https://www.awwwards.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
    ],
    fit: "adjacent",
    fitNote:
      "The Atlas is small; add filters only if the specimen count grows beyond one screen.",
  },
  {
    id: "layout-10-sidebar-content",
    name: "Sidebar + Content",
    kind: "Layout",
    aka: "Docs layout, navigation rail plus article",
    image: "layout-10-sidebar-content.jpg",
    imageType: "example",
    credit: "Example screenshot: Stripe Payments docs, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "A persistent left navigation column plus the article or content area, with optional in-page tabs for deeper structure.",
    signature: [
      "Persistent sidebar, often sticky",
      "Two navigation levels maximum",
      "Comfortable content measure",
      "Sidebar collapses to a menu on mobile",
    ],
    bestFor:
      "Documentation, help centres, knowledge bases and deep reference sites.",
    watchOuts:
      "A sidebar is a maintenance commitment; beyond two levels readers return to search.",
    links: [
      { label: "Stripe Payments docs", url: "https://docs.stripe.com/payments" },
      { label: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
    ],
    fit: "strong",
    fitNote:
      "Matches the manual's chapter rail plus document body; an Atlas detail page can use a plate index instead of a full sidebar.",
  },
  {
    id: "layout-11-dense-index",
    name: "Dense Index / Listing",
    kind: "Layout",
    aka: "Table listing, compact index",
    image: "layout-11-dense-index.jpg",
    imageType: "example",
    credit: "Example screenshot: Linear Customers, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "A high-density listing (table or compact cards) with columns for name, summary, category and link — more items per screen, less decoration.",
    signature: [
      "Row or compact-card layout with small type",
      "Sortable or filterable columns",
      "Summaries kept to one line",
      "Mobile turns rows into stacked cards",
    ],
    bestFor:
      "Scanning for one specific item among many similar entries: customers, releases, integrations.",
    watchOuts:
      "Tables need real columns; without them a plain list is clearer, and mobile tables need rethinking.",
    links: [
      { label: "Linear — customers", url: "https://linear.app/customers" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Console's command index and the Logbook archive could borrow this compactness.",
  },
  {
    id: "layout-12-two-up-offer",
    name: "Two-up Split Offer",
    kind: "Layout",
    aka: "Dual CTA cards, choose-your-path",
    image: "layout-12-two-up-offer.jpg",
    imageType: "example",
    credit: "Example screenshot: Headspace homepage, from Ploy's layout guide (29 Sep 2026).",
    definition:
      "Below a short centred intro, two equal cards present two genuine options or audiences, each with its own image, copy and CTA verb.",
    signature: [
      "Two equal cards side by side",
      "A different verb on each card",
      "Matching visual weight",
      "Stacks top-card-first on mobile",
    ],
    bestFor:
      "Two products or audiences where sending everyone down one path would lose half of them.",
    watchOuts:
      "Equal weight implies no recommendation; mark the preferred path if there is one, and remember the top card wins on mobile.",
    links: [
      { label: "Headspace", url: "https://www.headspace.com/" },
      { label: "Ploy — 12 proven layouts", url: "https://ploy.ai/blog/website-layout-examples" },
      { label: "Better Design — website layout", url: "https://better-design.com/blog/website-layout" },
    ],
    fit: "strong",
    fitNote:
      "Perfect for a 'For Daniel / For the Schema Overlord' dual path or a 'Read the manual / Open the workbench' choice block.",
  },
  {
    id: "layout-13-magazine",
    name: "Magazine / Issue-led Layout",
    kind: "Layout",
    aka: "Cover-led editorial, issue hero",
    image: "layout-13-magazine.jpg",
    imageType: "live",
    credit: "Live capture: kinfolk.com, Issue 62 page (31 Dec 2026).",
    definition:
      "Issue-led editorial layout: a strong cover or cover story anchors the screen, with numbering, buying or reading routes and secondary stories below.",
    signature: [
      "Cover or issue hero with numbering",
      "Large serif masthead and rules",
      "Buy / Read as two clear actions",
      "Story teasers beneath the fold",
    ],
    bestFor:
      "Independent magazines, journals, annual reports and campaign microsites.",
    watchOuts:
      "A beautiful cover can starve discovery; make the reading path obvious beyond the cover.",
    links: [
      { label: "Kinfolk", url: "https://www.kinfolk.com/" },
      { label: "The Gentlewoman", url: "https://thegentlewoman.co.uk/" },
      { label: "It's Nice That", url: "https://www.itsnicethat.com/" },
    ],
    fit: "strong",
    fitNote:
      "Kinfolk is the cleanest template for a chapter cover: issue number, plate title, central artifact, two quiet actions.",
  },
];
