// Builds the two catalogue outputs from ./data/*.mjs:
//   docs/research/website-design-types.md    (portable Markdown catalogue)
//   docs/research/website-design-types.html  (illustrated paper-and-ink research board)
// Usage: node docs/research/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { entries, meta, byFamily } from "./data/index.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const assetDir = path.join(here, "website-design-types");

// ---------------------------------------------------------------- numbering
const prefixes = { Style: "S", Layout: "L", Purpose: "P" };
const counters = { Style: 0, Layout: 0, Purpose: 0 };
const items = entries.map((entry) => ({
  ...entry,
  num: `${prefixes[entry.kind]}${String(++counters[entry.kind]).padStart(2, "0")}`,
  anchor: `${prefixes[entry.kind]}${String(counters[entry.kind]).padStart(2, "0")}`.toLowerCase(),
}));
const itemById = new Map(items.map((item) => [item.id, item]));
const groups = {
  Style: items.filter((item) => item.kind === "Style"),
  Layout: items.filter((item) => item.kind === "Layout"),
  Purpose: items.filter((item) => item.kind === "Purpose"),
};
const missingImages = items.filter((item) => !fs.existsSync(path.join(assetDir, item.image)));
if (missingImages.length) {
  console.error("Missing reference images:", missingImages.map((item) => item.image));
  process.exit(1);
}
const duplicateImages = items.length - new Set(items.map((item) => item.image)).size;
if (duplicateImages) throw new Error(`Expected unique images per entry; found ${duplicateImages} duplicate(s).`);

// -------------------------------------------------------------- link check
let linkCheck = null;
try {
  linkCheck = JSON.parse(fs.readFileSync(path.join(here, "link-check.json"), "utf8"));
} catch {
  linkCheck = null;
}
const linkState = (url) => (linkCheck?.results ? linkCheck.results[url] || null : null);
const uniqueEntryLinks = new Set(items.flatMap((item) => item.links.map((link) => link.url)));
const linkCount = linkCheck?.summary?.urls ?? uniqueEntryLinks.size;
const checkedDate = linkCheck ? `${linkCheck.checkedAt.slice(0, 10)} ${linkCheck.checkedAt.slice(11, 16)} UTC` : "not yet run";
const checkedShort = linkCheck ? linkCheck.checkedAt.slice(0, 10) : meta.captured;
const nonOk = linkCheck
  ? Object.entries(linkCheck.results)
      .filter(([, r]) => r.state !== "ok")
      .map(([url, r]) => ({ url, ...r }))
      .sort((a, b) => a.state.localeCompare(b.state) || a.status - b.status || a.url.localeCompare(b.url))
  : [];
const usedByLabel = (key) => itemById.get(key)?.num ?? (key === "source" ? "Source" : key === "gallery" ? "Gallery" : key);
const stateNote = (r) => {
  if (r.note) return r.note;
  if (r.state === "bot-walled") return "Bot wall for scripted checks; usually opens in a real browser.";
  if (r.state === "not-found") return "Returned not found; replace or revisit.";
  if (r.state === "error" || r.state === "network-error") return r.error ? `Automated check failed (${r.error}).` : "Automated check failed.";
  if (r.state === "unavailable") return `Returned HTTP ${r.status}.`;
  return "";
};
const linkTitle = (url) => {
  const r = linkState(url);
  if (!r) return "Link not checked yet.";
  if (r.state === "ok") return `Checked ${checkedShort}: HTTP ${r.status}.`;
  if (r.state === "bot-walled") return `Checked ${checkedShort}: bot-walled (HTTP ${r.status}); normally opens in a real browser.`;
  return `Checked ${checkedShort}: ${r.state}${r.status ? ` (HTTP ${r.status})` : ""}${r.error ? ` — ${r.error}` : ""}.`;
};

const familyMeta = {
  Style: { key: "Style", prefix: "s", roman: "I", title: "Visual styles", italic: "styles", familyNo: 2, kicker: "How it looks and feels" },
  Layout: { key: "Layout", prefix: "l", roman: "II", title: "Layout patterns", italic: "patterns", familyNo: 3, kicker: "How the page is arranged" },
  Purpose: { key: "Purpose", prefix: "p", roman: "III", title: "Website purposes", italic: "purposes", familyNo: 4, kicker: "What the site is for" },
};

// --------------------------------------------------------------- Markdown
function buildMarkdown() {
  const L = [];
  const push = (...lines) => L.push(...lines);

  push(`# ${meta.title}`, "", `**${meta.subtitle}**`, "");
  push(
    `*Research board · ${meta.date} · ${items.length} entries · ${items.length} reference images · ${linkCount} links checked*`,
    "",
    meta.intro,
    "",
    "## At a glance",
    "",
  );
  for (const family of meta.families) {
    const count = byFamily[family.key].length;
    push(`- **${family.title} (${count})** — ${family.kicker.toLowerCase()}. ${family.blurb}`);
  }
  push("", "## How to use this catalogue", "", meta.howTo, "");
  push(`> **Taxonomy note.** ${meta.taxonomyNote}`, "");
  push(`> **A note on this project.** ${meta.projectNote}`, "");

  push("## Shortlist for this project", "", "The entries marked **Fits this project**, grouped by what they can sharpen.", "");
  for (const group of meta.shortlist) {
    const list = group.ids.map((id) => itemById.get(id)).filter(Boolean);
    const kind = list[0]?.kind;
    push(`### ${familyMeta[kind].title}`, "", group.note, "");
    push(list.map((item) => `[${item.num} · ${item.name}](#${item.anchor})`).join(" · "), "");
  }

  push("## Contents", "");
  for (const kind of ["Style", "Layout", "Purpose"]) {
    push(`### ${familyMeta[kind].title} (${groups[kind].length})`, "");
    push(groups[kind].map((item) => `- [${item.num} · ${item.name}](#${item.anchor})`).join("\n"), "");
  }

  for (const kind of ["Style", "Layout", "Purpose"]) {
    const fm = familyMeta[kind];
    const family = meta.families.find((f) => f.key === kind);
    push(`## ${fm.title}`, "", `*${family.kicker} · ${groups[kind].length} entries.* ${family.blurb}`, "");
    for (const item of groups[kind]) {
      push(`<a id="${item.anchor}"></a>`, "", `### ${item.num} · ${item.name}`, "");
      push(`![${item.name} — reference screenshot](website-design-types/${item.image})`, "");
      push(`*${item.credit}*`, "");
      if (item.aka) push(`**Also known as:** ${item.aka}`, "");
      push(`**Definition.** ${item.definition}`, "");
      push("**Signature moves**", "");
      push(...item.signature.map((s) => `- ${s}`), "");
      push(`**Best for.** ${item.bestFor}`, "");
      push(`**Watch-outs.** ${item.watchOuts}`, "");
      push(`**Project fit — ${meta.fitLabels[item.fit]}.** ${item.fitNote}`, "");
      push(`**Study these:** ${item.links.map((link) => `[${link.label.replace(/[[\]]/g, "\\$&")}](${link.url})`).join(" · ")}`, "");
      push("---", "");
    }
  }

  push("## Method & sources", "", `*Research compiled ${meta.date}. ${meta.viewport}.*`, "");
  push("### Method", "", ...meta.method.map((step, i) => `${i + 1}. ${step}`), "");
  push("### Sources", "");
  for (const source of meta.sources) {
    push(`- **[${source.title}](${source.url})** — *${source.date}*. ${source.note}`);
  }
  push("", "### Inspiration galleries", "", meta.galleries.map((g) => `[${g.label}](${g.url})`).join(" · "), "");
  push("### Attribution & limits", "", meta.creditNote, "");
  push("### Exclusions & notes", "", ...meta.exclusions.map((x) => `- ${x}`), "");

  push("## Link check", "");
  if (!linkCheck) {
    push("Link check has not been run yet. Run `node docs/research/check-links.mjs` and rebuild.", "");
  } else {
    push(
      `Checked **${checkedDate}** · **${linkCheck.summary.urls}** unique URLs · **${linkCheck.summary.ok ?? 0}** OK · **${linkCheck.summary["bot-walled"] ?? 0}** bot-walled · **${(linkCheck.summary.urls ?? 0) - (linkCheck.summary.ok ?? 0) - (linkCheck.summary["bot-walled"] ?? 0)}** other. Full machine-readable results: [\`link-check.json\`](link-check.json).`,
      "",
      meta.linkCheckNote,
      "",
    );
    if (nonOk.length) {
      push("| State | HTTP | URL | Used by | Note |", "| --- | --- | --- | --- | --- |");
      for (const r of nonOk) {
        push(`| ${r.state} | ${r.status || "—"} | <${r.url}> | ${(r.usedBy || []).map(usedByLabel).join(", ")} | ${stateNote(r).replace(/\|/g, "\\|")} |`);
      }
      push("");
    }
  }

  push("## Files in this folder", "");
  push("- [`design-direction.md`](design-direction.md) — one-page direction recommendation distilled from this catalogue.");
  push("- [`website-design-types.md`](website-design-types.md) — this catalogue.");
  push("- [`website-design-types.html`](website-design-types.html) — illustrated, filterable research board in the project's paper-and-ink style.");
  push("- [`website-design-types/`](website-design-types/) — 79 reference screenshots (JPEG, max 1280 px wide).");
  push("- [`references-manifest.json`](references-manifest.json) — source URL and credit for every image.");
  push("- [`capture-references.mjs`](capture-references.mjs) — reproducible Playwright capture script for the 54 live sites.");
  push("- [`check-links.mjs`](check-links.mjs) — automated link checker; writes [`link-check.json`](link-check.json).");
  push("- [`build.mjs`](build.mjs) — regenerates both outputs from [`data/`](data/) (`board.css`, `board.js` style the HTML board).");
  push("");
  return L.join("\n");
}

// ------------------------------------------------------------------- HTML
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fitClass = (fit) => ({ strong: "strong", adjacent: "adjacent", reference: "reference" }[fit] || "reference");

function renderLink(url, label) {
  const r = linkState(url);
  const state = r?.state || "unchecked";
  return `<a href="${esc(url)}" target="_blank" rel="noopener" data-state="${esc(state)}" title="${esc(linkTitle(url))}">${esc(label)}</a>`;
}

function renderCard(item) {
  const fm = familyMeta[item.kind];
  const sig = item.signature.map((s) => `<li>${esc(s)}</li>`).join("");
  const links = item.links.map((l) => renderLink(l.url, l.label)).join("");
  return `
<article class="card" id="${item.anchor}" data-family="${fm.prefix === "s" ? "style" : fm.prefix === "l" ? "layout" : "purpose"}" data-fit="${esc(item.fit)}">
  <a class="card-shot" href="website-design-types/${esc(item.image)}" target="_blank" rel="noopener" title="Open full screenshot">
    <span class="card-num">${item.num}</span>
    <span class="card-kind">${esc(item.kind)}</span>
    <img src="website-design-types/${esc(item.image)}" alt="${esc(item.name)} — reference screenshot" loading="lazy" decoding="async">
  </a>
  <p class="credit">${esc(item.credit)}</p>
  <div class="card-body">
    <h3><a href="#${item.anchor}">${esc(item.name)}</a></h3>
    ${item.aka ? `<p class="aka">${esc(item.aka)}</p>` : ""}
    <p class="definition">${esc(item.definition)}</p>
    <span class="field-label">Signature moves</span>
    <ul class="sig">${sig}</ul>
    <p class="field"><b>Best for</b> ${esc(item.bestFor)}</p>
    <p class="field warn"><b>Watch-outs</b> ${esc(item.watchOuts)}</p>
    <div class="fit">
      <span class="badge ${fitClass(item.fit)}">${esc(meta.fitLabels[item.fit])}</span>
      <p class="fit-note">${esc(item.fitNote)}</p>
    </div>
    <div class="links" aria-label="Links to study">
      ${links}
    </div>
  </div>
</article>`;
}

function buildHtml() {
  const css = fs.readFileSync(path.join(here, "board.css"), "utf8");
  const js = fs.readFileSync(path.join(here, "board.js"), "utf8");
  const heroIds = [
    "style-print",
    "style-editorial",
    "layout-05-hero-above-product",
    "purpose-23-architecture",
    "style-scrapbook",
    "purpose-15-nonprofit",
  ];
  const heroPlates = heroIds
    .map((id) => itemById.get(id))
    .map(
      (item) => `<a class="plate" href="#${item.anchor}"><img src="website-design-types/${esc(item.image)}" alt="${esc(item.name)}" decoding="async"><figcaption><b>${item.num}</b><span>${esc(item.name)}</span></figcaption></a>`,
    )
    .join("\n");

  const howtoSteps = [
    ["01", "Start with the job", "Name what the site must do — its purpose. That decides which proof, paths and trust signals are non-negotiable before any styling starts."],
    ["02", "Choose the structure", meta.families[1].blurb],
    ["03", "Add one voice", "Choose one visual style to carry personality, or a single expressive layer inside a plainer structure. Two loud styles fight; one carries."],
  ];

  const onlineDate = linkCheck ? linkCheck.checkedAt.slice(0, 10) : meta.captured;

  const shortlistHtml = meta.shortlist
    .map((group) => {
      const list = group.ids.map((id) => itemById.get(id)).filter(Boolean);
      const kind = list[0]?.kind;
      const fm = familyMeta[kind];
      const minis = list
        .map(
          (item) => `<a class="mini" href="#${item.anchor}"><img src="website-design-types/${esc(item.image)}" alt="" loading="lazy" decoding="async"><span><b>${esc(item.name)}</b><small>${item.num} · ${esc(fm.title.replace(/s$/, ""))} · ${esc(meta.fitLabels[item.fit])}</small></span></a>`,
        )
        .join("\n");
      return `<div class="shortlist-group">
  <div class="shortlist-group-head"><h3>${esc(fm.title)}</h3><span>${list.length} entries</span></div>
  <p>${esc(group.note)}</p>
  <div class="mini-grid">${minis}</div>
</div>`;
    })
    .join("\n");

  const familiesHtml = ["Style", "Layout", "Purpose"]
    .map((kind, index) => {
      const fm = familyMeta[kind];
      const family = meta.families.find((f) => f.key === kind);
      const list = groups[kind];
      const indexLinks = list.map((item) => `<li><a href="#${item.anchor}" title="${esc(item.name)}">${item.num}</a></li>`).join("");
      return `<section class="family${index % 2 === 1 ? " alt" : ""}" id="${fm.prefix === "s" ? "styles" : fm.prefix === "l" ? "layouts" : "purposes"}" aria-labelledby="${fm.prefix}-title">
  <div class="family-inner">
    <header class="family-head">
      <div>
        <p class="family-kicker">Family ${fm.roman} · ${esc(family.kicker)} · ${list.length} entries</p>
        <h2 id="${fm.prefix}-title">${esc(fm.title).replace(new RegExp(" " + fm.italic + "$", "i"), ` <em>${fm.italic}</em>`)}</h2>
        <p class="family-blurb">${esc(family.blurb)}</p>
      </div>
      <div class="family-roman" aria-hidden="true">${fm.roman}</div>
    </header>
    <ul class="plate-index" aria-label="Jump to a plate">${indexLinks}</ul>
    <div class="cards">
${list.map(renderCard).join("\n")}
    </div>
  </div>
</section>`;
    })
    .join("\n");

  const nonOkRows = nonOk
    .map(
      (r) => `<tr>
  <td><span class="tpill ${esc(r.state)}">${esc(r.state)}</span></td>
  <td>${r.status || "—"}</td>
  <td class="url"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></td>
  <td>${esc((r.usedBy || []).map(usedByLabel).join(", "))}</td>
  <td>${esc(stateNote(r))}</td>
</tr>`,
    )
    .join("\n");

  const checkBlock = linkCheck
    ? `<div class="check-stats">
  <div class="check-stat ok"><b>${linkCheck.summary.ok ?? 0}</b><span>OK responses</span></div>
  <div class="check-stat wall"><b>${linkCheck.summary["bot-walled"] ?? 0}</b><span>Bot-walled</span></div>
  <div class="check-stat"><b>${(linkCheck.summary.urls ?? 0) - (linkCheck.summary.ok ?? 0) - (linkCheck.summary["bot-walled"] ?? 0)}</b><span>Timed out / other</span></div>
  <div class="check-stat"><b>${linkCheck.summary.urls}</b><span>Unique URLs checked</span></div>
</div>
<div class="table-wrap">
  <table class="checks">
    <caption>Non-OK results from the automated check on ${esc(checkedDate)} (full log: link-check.json)</caption>
    <thead><tr><th>State</th><th>HTTP</th><th>URL</th><th>Used by</th><th>Note</th></tr></thead>
    <tbody>
${nonOkRows}
    </tbody>
  </table>
</div>`
    : `<p class="check-note">Link check has not been run yet. Run <code>node docs/research/check-links.mjs</code> and rebuild.</p>`;

  const methodHtml = `<ol class="method-list">${meta.method.map((m) => `<li>${esc(m)}</li>`).join("")}</ol>
<p class="sub-kicker" style="margin-top:22px">Exclusions &amp; limits</p>
<ul class="exclusions">${meta.exclusions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<p class="attribution"><b>Attribution</b><br>${esc(meta.creditNote)}</p>`;

  const sourcesHtml = `<ul class="sources">${meta.sources
    .map(
      (s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><span class="src-meta">${esc(s.date)} · checked ${esc(onlineDate)}</span><p>${esc(s.note)}</p></li>`,
    )
    .join("")}</ul>
<p class="sub-kicker" style="margin-top:24px">Inspiration galleries</p>
<p style="margin:0;font-size:13px;line-height:1.6;color:var(--ink-soft);max-width:62ch">Browse these when you need fresh examples; check them before citing a trend, because galleries turn over quickly.</p>
<div class="galleries">${meta.galleries.map((g) => `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.label)}</a>`).join("")}</div>`;

  const stamp = linkCheck ? `Checked ${esc(onlineDate)}` : `Captures ${esc(meta.captured)}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(meta.title)} — Alpha Centauri // Research board</title>
    <meta name="description" content="${esc(meta.subtitle)}. ${items.length} entries with local reference screenshots and live links." />
    <style>
${css}
    </style>
  </head>
  <body>
    <a class="skip-link" href="#styles">Skip to the catalogue</a>

    <header class="masthead">
      <a class="brand" href="#top" aria-label="Alpha Centauri — back to top">
        <span class="brand-mark" aria-hidden="true">α</span>
        <span><strong>Alpha Centauri</strong><small>Engineering division · research board</small></span>
      </a>
      <nav aria-label="Board sections">
        <a href="#howto">How to use</a>
        <a href="#shortlist">Shortlist</a>
        <a href="#styles">Styles</a>
        <a href="#layouts">Layouts</a>
        <a href="#purposes">Purposes</a>
        <a href="#method">Method</a>
        <a href="#link-check">Link check</a>
      </nav>
      <span class="folio">No. 05 · ${esc(meta.date)}</span>
    </header>

    <main id="top">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="kicker">Illustrated field catalogue · ${items.length} plates</p>
          <h1 id="hero-title"><span>Website design</span> <em>types.</em></h1>
          <p class="hero-deck">Visual styles, layout patterns and website purposes — defined, pictured and linked.</p>
          <p class="hero-intro">${esc(meta.intro)}</p>
          <div class="hero-actions">
            <a class="btn" href="#styles">Browse the catalogue ↓</a>
            <a class="btn alt" href="#shortlist">Shortlist for this project</a>
          </div>
          <div class="stats" role="list" aria-label="Catalogue totals">
            <div class="stat" role="listitem"><b>${items.length}</b><span>Plates</span></div>
            <div class="stat" role="listitem"><b>${groups.Style.length}</b><span>Styles</span></div>
            <div class="stat" role="listitem"><b>${groups.Layout.length}</b><span>Layouts</span></div>
            <div class="stat" role="listitem"><b>${groups.Purpose.length}</b><span>Purposes</span></div>
            <div class="stat" role="listitem"><b>${linkCount}</b><span>Links checked</span></div>
          </div>
        </div>
        <aside class="specimen" aria-label="Six reference plates from the catalogue">
          <span class="specimen-stamp">${stamp}</span>
          <div class="specimen-head"><b>Plate sheet</b><span>Six of ${items.length} · desktop 1440 × 900</span></div>
          <div class="specimen-grid">
${heroPlates}
          </div>
          <p class="specimen-foot"><span>One unique image per entry</span><span>Live sites · curated demos · local captures</span></p>
        </aside>
      </section>

      <div class="band" aria-hidden="true">
        <span>Visual styles × ${groups.Style.length}</span>
        <span>Layout patterns × ${groups.Layout.length}</span>
        <span>Website purposes × ${groups.Purpose.length}</span>
        <span>${linkCount} links checked ${esc(checkedShort)}</span>
        <span>Paper-and-ink research board</span>
      </div>

      <section class="section bg-light" id="howto" aria-labelledby="howto-title">
        <div class="section-inner">
          <header class="sec-head">
            <span class="sec-no">00 — How to use</span>
            <div>
              <h2 id="howto-title">Three decisions, not one moodboard</h2>
              <p>${esc(meta.howTo)}</p>
            </div>
          </header>
          <div class="howto-grid">
${howtoSteps
  .map(([n, title, body]) => `<div class="howto"><span class="step" aria-hidden="true">${n}</span><h3>${esc(title)}</h3><p>${esc(body)}</p></div>`)
  .join("\n")}
          </div>
          <div class="note-grid">
            <div class="note"><h3>Taxonomy note</h3><p>${esc(meta.taxonomyNote)}</p></div>
            <div class="note cobalt"><h3>A note on this project</h3><p>${esc(meta.projectNote)}</p></div>
          </div>
        </div>
      </section>

      <section class="section" id="shortlist" aria-labelledby="shortlist-title">
        <div class="section-inner">
          <header class="sec-head">
            <span class="sec-no">01 — Shortlist</span>
            <div>
              <h2 id="shortlist-title">Relevant to this project</h2>
              <p>The entries marked <strong>Fits this project</strong>, grouped by what they can sharpen. These are the shortest route to refining the manual's paper-and-ink direction without turning it into a different site.</p>
            </div>
          </header>
${shortlistHtml}
        </div>
      </section>

      <div class="filterbar" role="search" aria-label="Filter the catalogue">
        <label class="search">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="q" type="search" placeholder="Search 79 entries, styles, purposes, links…" aria-label="Search the catalogue" autocomplete="off" spellcheck="false" />
        </label>
        <div class="seg-wrap">
          <span class="seg-label" id="family-label">Family</span>
          <div class="seg" role="group" aria-labelledby="family-label">
            <button type="button" data-filter-family="all" aria-pressed="true">All</button>
            <button type="button" data-filter-family="style" aria-pressed="false">Styles</button>
            <button type="button" data-filter-family="layout" aria-pressed="false">Layouts</button>
            <button type="button" data-filter-family="purpose" aria-pressed="false">Purposes</button>
          </div>
        </div>
        <div class="seg-wrap">
          <span class="seg-label" id="fit-label">Project fit</span>
          <div class="seg" role="group" aria-labelledby="fit-label">
            <button type="button" data-filter-fit="all" aria-pressed="true">All</button>
            <button type="button" data-filter-fit="strong" aria-pressed="false">Fits</button>
            <button type="button" data-filter-fit="adjacent" aria-pressed="false">Adjacent</button>
            <button type="button" data-filter-fit="reference" aria-pressed="false">Reference</button>
          </div>
        </div>
        <span class="filter-count" id="filter-count" role="status" aria-live="polite">Showing ${items.length} of ${items.length}</span>
      </div>

      <div id="catalogue">
${familiesHtml}
        <p class="empty" id="empty" hidden>Nothing matches those filters.<span>Try another word or reset the family and fit buttons.</span></p>
      </div>

      <section class="section bg-deep" id="method" aria-labelledby="method-title">
        <div class="section-inner">
          <header class="sec-head">
            <span class="sec-no">05 — Method &amp; sources</span>
            <div>
              <h2 id="method-title">How this catalogue was made</h2>
              <p>Research compiled ${esc(meta.date)}. ${esc(meta.viewport)}. Every entry has one unique reference image, checked links and a hand-written project-fit note.</p>
            </div>
          </header>
          <div class="method-grid">
            <div>
              <p class="sub-kicker">Method</p>
              <h3 class="sub-head">From links to plates</h3>
${methodHtml}
            </div>
            <div>
              <p class="sub-kicker">Sources</p>
              <h3 class="sub-head">What the taxonomy rests on</h3>
${sourcesHtml}
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="link-check" aria-labelledby="check-title">
        <div class="section-inner">
          <header class="sec-head">
            <span class="sec-no">06 — Link check</span>
            <div>
              <h2 id="check-title">Link health</h2>
              <p>${linkCheck ? `All ${linkCheck.summary.urls} unique URLs in the catalogue, sources and gallery list were requested automatically on <strong>${esc(checkedDate)}</strong>.` : "Link check has not been run yet."} ${esc(meta.linkCheckNote)}</p>
            </div>
          </header>
${checkBlock}
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="footer-inner">
        <div>
          <h2>Seventy-nine plates, <em>one clear direction.</em></h2>
          <p>Compiled as an internal design-research board for Alpha Centauri // Engineering Division. Every image is a real screenshot; every entry links to live sites and demos you can study. Designs remain the property of their creators.</p>
        </div>
        <div class="footer-meta">
          <a href="design-direction.md">design-direction.md</a><br>
          <a href="website-design-types.md">website-design-types.md</a><br>
          <a href="references-manifest.json">references-manifest.json</a><br>
          <a href="capture-references.mjs">capture-references.mjs</a><br>
          Set in Instrument Serif, Manrope &amp; JetBrains Mono<br>
          Alpha Centauri // Engineering Division · ${esc(meta.date)}
        </div>
      </div>
    </footer>

    <script>
${js}
    </script>
  </body>
</html>
`;
}

// ------------------------------------------------------------------ write
const mdPath = path.join(here, "website-design-types.md");
const htmlPath = path.join(here, "website-design-types.html");
fs.writeFileSync(mdPath, buildMarkdown());
fs.writeFileSync(htmlPath, buildHtml());
console.log(`Built ${mdPath}`);
console.log(`Built ${htmlPath}`);
console.log(`Entries: ${items.length} (${groups.Style.length} styles, ${groups.Layout.length} layouts, ${groups.Purpose.length} purposes)`);
console.log(`Links: ${linkCount} unique checked, ${nonOk.length} non-ok`);
