// Website purposes and industry archetypes, part A: P01–P19.
export const purposesA = [
  {
    id: "purpose-01-ecommerce",
    name: "E-commerce & Retail",
    kind: "Purpose",
    aka: "Online store, product catalogue",
    image: "purpose-01-ecommerce.jpg",
    imageType: "live",
    credit: "Live capture: muji.com store page (31 Dec 2026).",
    definition:
      "A browsable, searchable product catalogue with product pages, cart and checkout; brand lives in art direction around a familiar commerce skeleton.",
    signature: [
      "Category navigation and search",
      "Product cards with filters and sorting",
      "Product detail with variations and cart",
      "Campaign modules between product rows",
    ],
    bestFor:
      "Any brand selling multiple physical or digital products online.",
    watchOuts:
      "Creative navigation cannot cost findability, stock states or checkout accessibility.",
    links: [
      { label: "MUJI", url: "https://www.muji.com/" },
      { label: "HAY", url: "https://www.hay.com/" },
      { label: "Glossier", url: "https://www.glossier.com/" },
      { label: "Baymard Institute — UX research", url: "https://baymard.com/" },
    ],
    fit: "reference",
    fitNote:
      "The project sells nothing; borrow only the idea of a specimen catalogue with tidy item pages.",
  },
  {
    id: "purpose-02-fashion-beauty",
    name: "Fashion & Beauty",
    kind: "Purpose",
    aka: "Lifestyle commerce, campaign-led shop",
    image: "purpose-02-fashion-beauty.jpg",
    imageType: "live",
    credit: "Live capture: glossier.com (31 Dec 2026).",
    definition:
      "Image-led commerce where campaign photography, seasonal drops and brand mood dominate the homepage, with shop navigation close at hand.",
    signature: [
      "Full-bleed campaign imagery",
      "Editorial and shop cross-links",
      "Minimal navigation text over photos",
      "Product highlights below the fold",
    ],
    bestFor:
      "Fashion, beauty, jewellery and lifestyle labels with strong seasonal art direction.",
    watchOuts:
      "Heavy images hurt LCP; text over video needs contrast and a reduced-motion path.",
    links: [
      { label: "Glossier", url: "https://www.glossier.com/" },
      { label: "Dior", url: "https://www.dior.com/" },
      { label: "Free People", url: "https://www.freepeople.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "Useful for art-directed chapter openers; the manual's content must stay the hero.",
  },
  {
    id: "purpose-03-flagship",
    name: "Brand Flagship / Campaign",
    kind: "Purpose",
    aka: "Campaign microsite, launch experience",
    image: "purpose-03-flagship.jpg",
    imageType: "live",
    credit: "Live capture: dior.com fashion homepage (31 Dec 2026).",
    definition:
      "A single-brand world built around one launch or identity, prioritising atmosphere, story and cinematic media over catalogue depth.",
    signature: [
      "Cinematic hero film or imagery",
      "Story chapters instead of product lists",
      "One clear enter or explore action",
      "Optional sound and motion",
    ],
    bestFor:
      "Luxury launches, films, games, fashion houses and cultural campaigns.",
    watchOuts:
      "Atmosphere can obscure what the brand actually sells; entry overlays and autoplay annoy returning visitors.",
    links: [
      { label: "Dior", url: "https://www.dior.com/" },
      { label: "A24", url: "https://a24films.com/" },
      { label: "Moooi", url: "https://www.moooi.com/" },
    ],
    fit: "reference",
    fitNote:
      "The note-unsealing ceremony is the project's one cinematic moment; keep everything else functional.",
  },
  {
    id: "purpose-04-saas",
    name: "SaaS / B2B Software",
    kind: "Purpose",
    aka: "Product marketing site, software landing",
    image: "purpose-04-saas.jpg",
    imageType: "live",
    credit: "Live capture: slack.com (31 Dec 2026).",
    definition:
      "A product marketing site that explains a software capability, proves it with UI, logos and metrics, and routes visitors to demo or sign-up.",
    signature: [
      "Value-proposition hero with product screenshot",
      "Feature tabs or bento plus integrations",
      "Logo wall, metrics and testimonials",
      "Pricing, docs and demo CTAs",
    ],
    bestFor:
      "B2B and B2C software products with a trial or demo motion.",
    watchOuts:
      "Feature dumping and stock imagery blur differentiation; pricing and docs must not contradict marketing.",
    links: [
      { label: "Slack", url: "https://slack.com/" },
      { label: "Stripe", url: "https://stripe.com/" },
      { label: "Linear", url: "https://linear.app/" },
      { label: "Notion", url: "https://www.notion.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "The workbench is a product-like showcase; borrow the proof-then-CTA rhythm, not the SaaS template.",
  },
  {
    id: "purpose-05-fintech",
    name: "Fintech & Banking",
    kind: "Purpose",
    aka: "Neobank, payments, financial infrastructure",
    image: "purpose-05-fintech.jpg",
    imageType: "live",
    credit: "Live capture: mercury.com (31 Dec 2026).",
    definition:
      "Financial product sites that pair trust signals, compliance clarity and real product UI with confident, often dark or editorial branding.",
    signature: [
      "Trust, security and regulatory cues",
      "Product UI or phone mockups",
      "Clear fee and rate transparency",
      "Demo or apply CTA with risk disclaimers",
    ],
    bestFor:
      "Neobanks, payment rails, accounting, investing and B2B finance.",
    watchOuts:
      "Regulated claims need legal review; dark-luxury styling can hide fees and erode trust.",
    links: [
      { label: "Mercury", url: "https://mercury.com/" },
      { label: "Stripe", url: "https://stripe.com/" },
      { label: "Brex", url: "https://www.brex.com/" },
    ],
    fit: "reference",
    fitNote:
      "No direct application; useful for crisp numeric and monospace typography.",
  },
  {
    id: "purpose-06-ai-product",
    name: "AI Product / Copilot",
    kind: "Purpose",
    aka: "AI SaaS, agent platform",
    image: "purpose-06-ai-product.jpg",
    imageType: "live",
    credit: "Live capture: lengo.ai (31 Dec 2026).",
    definition:
      "AI-native product sites that demonstrate a capability through prompt-to-output moments, glowing visual language and clear guardrails.",
    signature: [
      "Prompt or input UI in the hero",
      "Before/after or live demo blocks",
      "Benchmark claims with safety notes",
      "Trial CTA or waitlist",
    ],
    bestFor: "AI tools, copilots, agents and model-powered features.",
    watchOuts:
      "Hype copy and unverifiable benchmarks erode trust; disclose limits and keep latency expectations honest.",
    links: [
      { label: "Lengo AI", url: "https://www.lengo.ai/" },
      { label: "Anthropic", url: "https://www.anthropic.com/" },
      { label: "Mistral AI", url: "https://mistral.ai/" },
    ],
    fit: "reference",
    fitNote:
      "Not a project requirement; a reminder that concrete demos beat abstract claims.",
  },
  {
    id: "purpose-07-research-lab",
    name: "Research Lab / Institute",
    kind: "Purpose",
    aka: "Think tank, AI lab, foundation",
    image: "purpose-07-research-lab.jpg",
    imageType: "live",
    credit: "Live capture: anthropic.com (31 Dec 2026).",
    definition:
      "An institutional site publishing research, people, safety or ethics positions and public-interest work with restrained, essayistic design.",
    signature: [
      "Serif or editorial typography",
      "Publications and research index",
      "Mission, people and careers pages",
      "Quiet palette with one strong visual",
    ],
    bestFor:
      "Research labs, foundations, policy institutes, AI labs and think tanks.",
    watchOuts:
      "Dense academic copy needs strong navigation and search; mission language should stay specific.",
    links: [
      { label: "Anthropic", url: "https://www.anthropic.com/" },
      { label: "Google DeepMind", url: "https://deepmind.google/" },
      { label: "MIT Media Lab", url: "https://www.media.mit.edu/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Logbook is essentially a research notebook; this shows how quiet type can present opaque technical work.",
  },
  {
    id: "purpose-08-devtools",
    name: "Developer Tools",
    kind: "Purpose",
    aka: "API platform, CLI, infrastructure",
    image: "purpose-08-devtools.jpg",
    imageType: "live",
    credit: "Live capture: github.com (31 Dec 2026).",
    definition:
      "Sites for APIs, CLIs, SDKs and infrastructure that balance product marketing with docs, code samples and open-source credibility.",
    signature: [
      "Code blocks and quickstart near the top",
      "Dark UI with monospace details",
      "Changelog, integrations and GitHub proof",
      "Docs one click away",
    ],
    bestFor:
      "Developer platforms, libraries, infrastructure and technical SaaS.",
    watchOuts:
      "Developers bounce on vague copy; show real snippets, limits and pricing, and avoid fake terminals.",
    links: [
      { label: "GitHub", url: "https://github.com/" },
      { label: "Stripe Docs", url: "https://docs.stripe.com/" },
      { label: "Vercel", url: "https://vercel.com/" },
      { label: "Supabase", url: "https://supabase.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Console and Colophon are dev-tool-adjacent; code-sample honesty applies to API-less local demos too.",
  },
  {
    id: "purpose-09-docs",
    name: "Documentation / Knowledge Base",
    kind: "Purpose",
    aka: "Docs site, help centre, wiki",
    image: "purpose-09-docs.jpg",
    imageType: "live",
    credit: "Live capture: developer.mozilla.org (31 Dec 2026).",
    definition:
      "A reference site organised for finding and reading: sidebar navigation, search, code or API examples and versioned guides.",
    signature: [
      "Sidebar or table of contents plus search",
      "Short pages with anchor links",
      "Copyable code or worked examples",
      "Feedback and version controls",
    ],
    bestFor: "Software docs, APIs, design systems, help centres and wikis.",
    watchOuts:
      "Navigation debt grows quickly; stale examples are worse than none.",
    links: [
      { label: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/" },
      { label: "Stripe Docs", url: "https://docs.stripe.com/" },
      { label: "GOV.UK Design System", url: "https://design-system.service.gov.uk/" },
    ],
    fit: "strong",
    fitNote:
      "The Specimen Atlas is a small wiki; MDN's page rhythm (lead, anchors, examples) is a sturdy model.",
  },
  {
    id: "purpose-10-dashboard",
    name: "Dashboard / Web App",
    kind: "Purpose",
    aka: "Analytics app, internal tool, admin panel",
    image: "purpose-10-dashboard.jpg",
    imageType: "live",
    credit: "Live capture: metabase.com (showing a product analytics UI, 31 Dec 2026).",
    definition:
      "A logged-in or public tool interface where charts, tables, filters and controls dominate, optimised for repeated use rather than storytelling.",
    signature: [
      "Persistent navigation and workspace chrome",
      "Cards with metrics and charts",
      "Filters, date ranges and tables",
      "Empty, loading and error states",
    ],
    bestFor:
      "Analytics, operations, internal tools, admin panels and planning apps.",
    watchOuts:
      "Marketing flourishes waste space; chart colour and zoom must be accessible and dense screens need keyboard support.",
    links: [
      { label: "Metabase", url: "https://www.metabase.com/" },
      { label: "Retool", url: "https://retool.com/" },
      { label: "Grafana Play", url: "https://play.grafana.org/" },
      { label: "Observable", url: "https://observablehq.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Calibration panel and workload meters are mini-dashboards; borrow status clarity, not endless chrome.",
  },
  {
    id: "purpose-11-data-journalism",
    name: "Data Journalism / Data-first",
    kind: "Purpose",
    aka: "Visual storytelling, explanatory data site",
    image: "purpose-11-data-journalism.jpg",
    imageType: "live",
    credit: "Live capture: pudding.cool (31 Dec 2026).",
    definition:
      "Explanatory sites where charts, maps and interactive datasets carry the argument, wrapped in editorial typography and narrative.",
    signature: [
      "Big number or chart lede",
      "Scrollytelling or stepped annotations",
      "Methodology and source notes",
      "Shareable, embeddable graphics",
    ],
    bestFor:
      "Investigations, research explainers, reports and data-heavy stories.",
    watchOuts:
      "Charts without context or mobile fallbacks fail readers; annotation density can overwhelm.",
    links: [
      { label: "The Pudding", url: "https://pudding.cool/" },
      { label: "Observable", url: "https://observablehq.com/" },
      { label: "Our World in Data", url: "https://ourworldindata.org/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Signal Room timeline is data storytelling in miniature; The Pudding's annotation style is a good model.",
  },
  {
    id: "purpose-12-portfolio",
    name: "Portfolio",
    kind: "Purpose",
    aka: "Personal portfolio, showcase site",
    image: "purpose-12-portfolio.jpg",
    imageType: "live",
    credit: "Live capture: brittanychiang.com (31 Dec 2026).",
    definition:
      "A personal site that presents selected work, role, process and contact, balancing personality with fast case-study scanning.",
    signature: [
      "Work grid or featured case studies",
      "About plus availability and contact",
      "Role and outcomes on each project",
      "Custom identity that does not hide the work",
    ],
    bestFor:
      "Designers, engineers, writers, photographers and students.",
    watchOuts:
      "Clever interactions obstruct content or break on mobile; portfolios without outcomes read as galleries.",
    links: [
      { label: "Brittany Chiang", url: "https://brittanychiang.com/" },
      { label: "Pentagram", url: "https://www.pentagram.com/" },
      { label: "Awwwards", url: "https://www.awwwards.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Logbook is a portfolio-shaped artifact; clarity about decisions beats showy reveals.",
  },
  {
    id: "purpose-13-agency",
    name: "Agency / Studio",
    kind: "Purpose",
    aka: "Creative studio, design consultancy",
    image: "purpose-13-agency.jpg",
    imageType: "live",
    credit: "Live capture: pentagram.com (31 Dec 2026).",
    definition:
      "A studio site that sells capability and taste through case studies, client logos, process and a strong visual identity.",
    signature: [
      "Showreel or bold hero",
      "Case studies with outcomes",
      "Services, process and team",
      "Start-a-project CTA",
    ],
    bestFor:
      "Design, branding, development, film and marketing agencies.",
    watchOuts:
      "Awards-driven effects can slow the site; case studies must state the problem and result, not only pretty frames.",
    links: [
      { label: "Pentagram", url: "https://www.pentagram.com/" },
      { label: "DixonBaxi", url: "https://www.dixonbaxi.com/" },
      { label: "Active Theory", url: "https://activetheory.net/" },
    ],
    fit: "reference",
    fitNote:
      "The project is a personal gift, not an agency; borrow case-study framing for the Logbook.",
  },
  {
    id: "purpose-14-corporate",
    name: "Corporate / Enterprise",
    kind: "Purpose",
    aka: "Enterprise site, investor relations",
    image: "purpose-14-corporate.jpg",
    imageType: "live",
    credit: "Live capture: ibm.com (31 Dec 2026).",
    definition:
      "Enterprise-scale sites that explain many offerings, industries and investor news under a consistent design system.",
    signature: [
      "Mega-menu plus product and industry taxonomy",
      "Proof points, research and newsroom",
      "Investor, careers and ESG sections",
      "Design-system consistency across pages",
    ],
    bestFor:
      "Large companies, consultancies, industrials and publicly traded firms.",
    watchOuts:
      "Committee design becomes bland and deep content gets buried; search and information architecture matter more than hero trends.",
    links: [
      { label: "IBM", url: "https://www.ibm.com/" },
      { label: "Microsoft", url: "https://www.microsoft.com/" },
      { label: "Siemens", url: "https://www.siemens.com/" },
    ],
    fit: "reference",
    fitNote:
      "No direct relevance beyond seeing how a strong type system survives at scale.",
  },
  {
    id: "purpose-15-nonprofit",
    name: "Nonprofit / Cause",
    kind: "Purpose",
    aka: "Charity, NGO, campaign",
    image: "purpose-15-nonprofit.jpg",
    imageType: "live",
    credit: "Live capture: charitywater.org (31 Dec 2026).",
    definition:
      "A mission-led site that builds urgency and trust, tells beneficiary stories and converts visitors to donate, volunteer or act.",
    signature: [
      "Emotional hero image with a clear need",
      "Donation CTA repeated with amounts",
      "Impact numbers and transparency",
      "Stories from the field",
    ],
    bestFor:
      "Charities, NGOs, campaigns, foundations and community projects.",
    watchOuts:
      "Poverty porn and vague impact claims erode trust; donation forms must be short and accessible.",
    links: [
      { label: "charity: water", url: "https://www.charitywater.org/" },
      { label: "WWF", url: "https://www.worldwildlife.org/" },
      { label: "DonorsChoose", url: "https://www.donorschoose.org/" },
    ],
    fit: "reference",
    fitNote:
      "Not applicable to the gift itself; a model for one clear CTA repeated down the page.",
  },
  {
    id: "purpose-16-education",
    name: "Education / E-learning",
    kind: "Purpose",
    aka: "Online course, MOOC, school",
    image: "purpose-16-education.jpg",
    imageType: "live",
    credit: "Live capture: khanacademy.org (31 Dec 2026).",
    definition:
      "Course or learning sites that explain outcomes, let learners browse subjects and shepherd them into a lesson or sign-up.",
    signature: [
      "Subject and course discovery",
      "Progress or quiz-based hero",
      "Social proof from learners",
      "Start-learning CTA",
    ],
    bestFor: "Schools, MOOCs, tutoring, cohort courses and training.",
    watchOuts:
      "Choice overload without level or effort cues; avoid dark patterns in trial and cancellation flows.",
    links: [
      { label: "Khan Academy", url: "https://www.khanacademy.org/" },
      { label: "Duolingo", url: "https://www.duolingo.com/" },
      { label: "Coursera", url: "https://www.coursera.org/" },
      { label: "edX", url: "https://www.edx.org/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Signal Room and workbench are learning experiences; use outcome-first framing and visible progress.",
  },
  {
    id: "purpose-17-kids",
    name: "Kids / Playful Learning",
    kind: "Purpose",
    aka: "Children's site, creative coding, playful education",
    image: "purpose-17-kids.jpg",
    imageType: "live",
    credit: "Live capture: scratch.mit.edu (31 Dec 2026).",
    definition:
      "Playful, illustrated sites that invite children (and adults) to create, code or learn through simple verbs and large friendly controls.",
    signature: [
      "Bright illustration and mascots",
      "One big verb: Create, Play, Learn",
      "Minimal text and large tap targets",
      "Safety and parent information nearby",
    ],
    bestFor:
      "Kids' apps, creative coding, games, museums and family learning.",
    watchOuts:
      "Child privacy and parental consent matter; menus designed for kids can confuse adults and vice versa.",
    links: [
      { label: "Scratch", url: "https://scratch.mit.edu/" },
      { label: "Duolingo", url: "https://www.duolingo.com/" },
      { label: "PBS Kids", url: "https://pbskids.org/" },
    ],
    fit: "reference",
    fitNote:
      "Out of scope visually, but 'Imagine, Program, Share' shows how one verb can organise a whole site.",
  },
  {
    id: "purpose-18-government",
    name: "Government / Civic Services",
    kind: "Purpose",
    aka: "Public sector, civic tech, gov site",
    image: "purpose-18-government.jpg",
    imageType: "live",
    credit: "Live capture: gov.uk (31 Dec 2026).",
    definition:
      "Public-service sites designed for clarity and inclusion: plain language, task-first navigation, accessible components and no branding tricks.",
    signature: [
      "Search plus service categories",
      "Plain language and step-by-step guides",
      "Design-system components",
      "Accessibility statements and feedback",
    ],
    bestFor:
      "Government services, councils, public agencies and civic programs.",
    watchOuts:
      "Accessibility and translation are obligations, not enhancements; test with assistive technology and low-bandwidth users.",
    links: [
      { label: "GOV.UK", url: "https://www.gov.uk/" },
      { label: "GOV.UK Design System", url: "https://design-system.service.gov.uk/" },
      { label: "U.S. Web Design System", url: "https://designsystem.digital.gov/" },
      { label: "Digital.gov", url: "https://digital.gov/" },
    ],
    fit: "strong",
    fitNote:
      "GOV.UK is the gold standard for accessible structure; its labels and focus patterns should inform the Console and Calibration.",
  },
  {
    id: "purpose-19-healthcare",
    name: "Healthcare",
    kind: "Purpose",
    aka: "Clinic, telehealth, wellness provider",
    image: "purpose-19-healthcare.jpg",
    imageType: "live",
    credit: "Live capture: onemedical.com (31 Dec 2026).",
    definition:
      "Health provider and wellness sites that explain services, make booking easy and reassure with credentials, insurance and patient stories.",
    signature: [
      "Find a doctor or book CTA",
      "Service and insurance clarity",
      "Warm clinical photography",
      "Privacy and emergency disclaimers",
    ],
    bestFor:
      "Clinics, hospitals, telehealth, mental health and wellness providers.",
    watchOuts:
      "Sensitive data requires consent and compliance; avoid overpromising outcomes and check colour-dependent alerts.",
    links: [
      { label: "One Medical", url: "https://www.onemedical.com/" },
      { label: "NHS", url: "https://www.nhs.uk/" },
      { label: "Headspace", url: "https://www.headspace.com/" },
      { label: "Hims", url: "https://www.hims.com/" },
    ],
    fit: "reference",
    fitNote:
      "A calm, reassuring tone and clear booking path are the takeaways; clinical trust signals do not apply.",
  },
];
