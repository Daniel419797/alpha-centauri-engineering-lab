// Website purposes and industry archetypes, part B: P20–P37.
export const purposesB = [
  {
    id: "purpose-20-travel",
    name: "Travel & Hospitality",
    kind: "Purpose",
    aka: "Hotel, resort, vacation rental, tour",
    image: "purpose-20-travel.jpg",
    imageType: "live",
    credit: "Live capture: airbnb.com (31 Dec 2026).",
    definition:
      "Booking-led sites where destination imagery sells the stay and availability, map, dates and pricing make it bookable.",
    signature: [
      "Search bar with dates and guests",
      "Destination or listing cards",
      "Map plus amenities filters",
      "Reviews and flexible-cancellation messaging",
    ],
    bestFor:
      "Hotels, resorts, vacation rentals, tours and travel marketplaces.",
    watchOuts:
      "Image weight kills mobile speed; availability and fees must be transparent and date inputs accessible.",
    links: [
      { label: "Airbnb", url: "https://www.airbnb.com/" },
      { label: "Aman", url: "https://www.aman.com/" },
      { label: "Belmond", url: "https://www.belmond.com/" },
    ],
    fit: "reference",
    fitNote:
      "No commercial booking here; useful for the poise of Aman and the clear search affordances of Airbnb.",
  },
  {
    id: "purpose-21-restaurant",
    name: "Restaurant / Food & Drink",
    kind: "Purpose",
    aka: "Fine dining, café, bar, brewery",
    image: "purpose-21-restaurant.jpg",
    imageType: "live",
    credit: "Live capture: elevenmadisonpark.com (New Year's Eve notice visible, 31 Dec 2026).",
    definition:
      "Restaurant sites that set the appetite and mood, then make menus, reservations, hours and location effortless to find.",
    signature: [
      "Appetite-driven photography",
      "Menu, wine list and reservation links",
      "Hours, address and map in the footer",
      "Seasonal or chef's story",
    ],
    bestFor: "Restaurants, cafés, bars, breweries and supper clubs.",
    watchOuts:
      "PDF-only menus and mystery reservation links frustrate; autoplay video and hard-to-read script type hurt.",
    links: [
      { label: "Eleven Madison Park", url: "https://www.elevenmadisonpark.com/" },
      { label: "Blue Hill", url: "https://www.bluehillfarm.com/" },
      { label: "Noma", url: "https://noma.dk/" },
      { label: "Osteria Francescana", url: "https://www.osteriafrancescana.it/" },
    ],
    fit: "reference",
    fitNote:
      "Fine-dining sites show how pacing and photography create appetite; the note could borrow that sensory pacing.",
  },
  {
    id: "purpose-22-realestate",
    name: "Real Estate / Property",
    kind: "Purpose",
    aka: "Property portal, estate agency",
    image: "purpose-22-realestate.jpg",
    imageType: "live",
    credit: "Live capture: themodernhouse.com (31 Dec 2026).",
    definition:
      "Property listing and agency sites with strong photography, map or search, specs and contact or viewing booking.",
    signature: [
      "Search by location, price and bedrooms",
      "Listing cards with strong photography",
      "Neighbourhood or area guides",
      "Agent contact and viewing booking",
    ],
    bestFor:
      "Agencies, developers, rentals and design-led property portals.",
    watchOuts:
      "Listings need structured data, accurate availability and fast filters; gallery lightboxes must be keyboard-accessible.",
    links: [
      { label: "The Modern House", url: "https://themodernhouse.com/" },
      { label: "Zillow", url: "https://www.zillow.com/" },
      { label: "Rightmove", url: "https://www.rightmove.co.uk/" },
    ],
    fit: "adjacent",
    fitNote:
      "The Modern House's editorial captions and restrained grid suit the Specimen Atlas more than the manual's front pages.",
  },
  {
    id: "purpose-23-architecture",
    name: "Architecture & Design Practice",
    kind: "Purpose",
    aka: "Architecture studio, design firm",
    image: "purpose-23-architecture.jpg",
    imageType: "live",
    credit: "Live capture: big.dk (31 Dec 2026).",
    definition:
      "Project-led sites where large photographs, plans and clear project metadata let the work speak, with an understated contact route.",
    signature: [
      "Project index by typology, place or year",
      "Large image-rich project pages",
      "Credits and technical data",
      "Quiet typography and generous margins",
    ],
    bestFor:
      "Architecture firms, landscape and interior studios and design practices.",
    watchOuts:
      "Image performance and alt/caption quality; hide-and-seek navigation frustrates clients and press.",
    links: [
      { label: "BIG", url: "https://big.dk/" },
      { label: "Foster + Partners", url: "https://www.fosterandpartners.com/" },
      { label: "OMA", url: "https://www.oma.com/" },
      { label: "ArchDaily", url: "https://www.archdaily.com/" },
    ],
    fit: "strong",
    fitNote:
      "BIG's project index — place, typology, one strong image — is a direct model for the Specimen Atlas index.",
  },
  {
    id: "purpose-24-events",
    name: "Events & Conferences",
    kind: "Purpose",
    aka: "Conference, festival, meetup, launch event",
    image: "purpose-24-events.jpg",
    imageType: "live",
    credit: "Live capture: config.figma.com (31 Dec 2026).",
    definition:
      "Event sites that create anticipation and deliver practical details: programme, speakers, venue, tickets and travel.",
    signature: [
      "Date, location and CTA above the fold",
      "Speaker or programme grid",
      "Schedule and ticket tiers",
      "Venue, travel and FAQ",
    ],
    bestFor:
      "Conferences, festivals, meetups, launches and workshops.",
    watchOuts:
      "Schedule changes need one source of truth; countdown gimmicks do not make up for missing dates or prices.",
    links: [
      { label: "Figma Config", url: "https://config.figma.com/" },
      { label: "Smashing Conference", url: "https://www.smashingconf.com/" },
      { label: "Web Summit", url: "https://websummit.com/" },
    ],
    fit: "reference",
    fitNote:
      "The 'save the date' energy fits a Christmas gift reveal, but this project is timeless rather than an event.",
  },
  {
    id: "purpose-25-news",
    name: "News & Media",
    kind: "Purpose",
    aka: "Newspaper, tech publication, magazine",
    image: "purpose-25-news.jpg",
    imageType: "live",
    credit: "Live capture: theverge.com (31 Dec 2026).",
    definition:
      "High-frequency publishing sites organised for scanning: lead story, topic rails, live updates, newsletters and subscriptions.",
    signature: [
      "Top stories and breaking or live rail",
      "Topic tags and author pages",
      "Newsletter and sign-up prompts",
      "Sticky navigation and search",
    ],
    bestFor:
      "Newspapers, tech media, trade press and independent newsrooms.",
    watchOuts:
      "Ad density, paywalls and notification prompts wreck reading; speed and factual hierarchy matter most.",
    links: [
      { label: "The Verge", url: "https://www.theverge.com/" },
      { label: "The Guardian", url: "https://www.theguardian.com/international" },
      { label: "Reuters", url: "https://www.reuters.com/" },
      { label: "BBC", url: "https://www.bbc.com/" },
    ],
    fit: "reference",
    fitNote:
      "Not a publishing operation; The Verge shows how a strong identity survives high content volume.",
  },
  {
    id: "purpose-26-blog",
    name: "Blog / Personal Site",
    kind: "Purpose",
    aka: "Personal blog, essay site, digital garden",
    image: "purpose-26-blog.jpg",
    imageType: "live",
    credit: "Live capture: craigmod.com (31 Dec 2026).",
    definition:
      "A personal, long-form publishing site where typography, essay navigation and a sense of place matter more than conversion.",
    signature: [
      "Essay index with dates and topics",
      "Comfortable reading measure",
      "Newsletter or RSS follow",
      "Small about or now page",
    ],
    bestFor:
      "Writers, photographers, researchers, developers and diary-style projects.",
    watchOuts:
      "Endless sidebar widgets distract; avoid tiny body text and keep old archives readable.",
    links: [
      { label: "Craig Mod", url: "https://craigmod.com/" },
      { label: "Maggie Appleton", url: "https://maggieappleton.com/" },
      { label: "Robin Sloan", url: "https://www.robinsloan.com/" },
    ],
    fit: "strong",
    fitNote:
      "The Logbook is a blog at heart; Craig Mod's essay-first navigation and photo-essay rhythm are close to the project's voice.",
  },
  {
    id: "purpose-27-community",
    name: "Community & Forum",
    kind: "Purpose",
    aka: "Forum, Q&A, curator network, social",
    image: "purpose-27-community.jpg",
    imageType: "live",
    credit: "Live capture: are.na (31 Dec 2026).",
    definition:
      "Member-driven sites where profiles, threads, tags or curated collections let people browse and contribute; identity and discovery are the core.",
    signature: [
      "Profile and contribution history",
      "Threads, tags or collections",
      "Search and sort/filter",
      "Moderation and reporting tools",
    ],
    bestFor:
      "Forums, Q&A, creative communities, alumni networks and curator platforms.",
    watchOuts:
      "Empty-state design and moderation scale are hard; onboarding must make the first post or follow easy.",
    links: [
      { label: "Are.na", url: "https://www.are.na/" },
      { label: "Hacker News", url: "https://news.ycombinator.com/" },
      { label: "Discourse", url: "https://www.discourse.org/" },
      { label: "Reddit", url: "https://www.reddit.com/" },
    ],
    fit: "reference",
    fitNote:
      "No accounts here; Are.na's calm card grid is still a good model for browsing connected specimens.",
  },
  {
    id: "purpose-28-membership",
    name: "Membership & Subscription",
    kind: "Purpose",
    aka: "Substack, Patreon, paid newsletter",
    image: "purpose-28-membership.jpg",
    imageType: "live",
    credit: "Live capture: substack.com (31 Dec 2026).",
    definition:
      "Sites that convert readers or listeners into paying members with clear benefits, tiered pricing and recurring content value.",
    signature: [
      "Benefit-led hero with pricing tiers",
      "Free versus paid comparison",
      "Creator or publication voice",
      "Sign-up flow with plan summary",
    ],
    bestFor:
      "Newsletters, podcasts, creators, research briefs and member organisations.",
    watchOuts:
      "Hidden renewal terms and cramped plan tables breed distrust; make cancellation as easy as joining.",
    links: [
      { label: "Substack", url: "https://substack.com/" },
      { label: "Memberful", url: "https://www.memberful.com/" },
      { label: "Ghost", url: "https://ghost.org/" },
    ],
    fit: "reference",
    fitNote:
      "Not applicable; the tier table is a useful reminder to keep choices few and comparable.",
  },
  {
    id: "purpose-29-booking",
    name: "Booking & Scheduling",
    kind: "Purpose",
    aka: "Calendly, reservation tool, appointment booking",
    image: "purpose-29-booking.jpg",
    imageType: "live",
    credit: "Live capture: cal.com (31 Dec 2026).",
    definition:
      "Sites built around choosing a time: availability calendars, service selection, timezone handling and confirmation.",
    signature: [
      "Service and duration selection",
      "Live calendar and timezone picker",
      "Booking summary and confirmation",
      "Reschedule/cancel and reminders",
    ],
    bestFor:
      "Scheduling tools, clinics, salons, consultations, restaurants and classes.",
    watchOuts:
      "Timezone and accessibility pitfalls; double-booking and unclear cancellation policies destroy trust.",
    links: [
      { label: "Cal.com", url: "https://cal.com/" },
      { label: "Calendly", url: "https://calendly.com/" },
      { label: "OpenTable", url: "https://www.opentable.com/" },
    ],
    fit: "reference",
    fitNote:
      "Not needed for a static gift; the clear date/time hierarchy is worth noting for the sealed note.",
  },
  {
    id: "purpose-30-marketplace",
    name: "Marketplace / Search-driven Library",
    kind: "Purpose",
    aka: "Stock library, directory, classifieds, marketplace",
    image: "purpose-30-marketplace.jpg",
    imageType: "live",
    credit: "Live capture: unsplash.com (31 Dec 2026).",
    definition:
      "Two-sided or search-heavy sites where discovery happens through search, tags, filters and contributor uploads; content volume is the product.",
    signature: [
      "Search dominant in the hero",
      "Tag or collection browsing",
      "Contributor profiles and licensing",
      "Infinite or paginated result grid",
    ],
    bestFor:
      "Stock media, marketplaces, directories, job boards and classifieds.",
    watchOuts:
      "Search relevance, licensing clarity and contributor trust make or break it; endless scripts slow everything.",
    links: [
      { label: "Unsplash", url: "https://unsplash.com/" },
      { label: "Are.na", url: "https://www.are.na/" },
      { label: "Etsy", url: "https://www.etsy.com/" },
      { label: "Awwwards", url: "https://www.awwwards.com/" },
    ],
    fit: "reference",
    fitNote:
      "The photo credits in this research depend on such libraries; the manual itself is a single-authored artifact.",
  },
  {
    id: "purpose-31-music",
    name: "Music & Audio",
    kind: "Purpose",
    aka: "Artist site, label, podcast, record shop",
    image: "purpose-31-music.jpg",
    imageType: "live",
    credit: "Live capture: bandcamp.com (31 Dec 2026).",
    definition:
      "Sites for artists, labels and audio products where listening, tour dates, merch and visual world-building sit together.",
    signature: [
      "Embedded player or music CTA",
      "Tour, merch and news modules",
      "Strong cover-art art direction",
      "Mailing-list sign-up",
    ],
    bestFor:
      "Musicians, bands, labels, podcasts, record shops and audio tools.",
    watchOuts:
      "Autoplay audio is hostile; player widgets can be inaccessible and privacy-invasive if third-party embeds dominate.",
    links: [
      { label: "Bandcamp", url: "https://bandcamp.com/" },
      { label: "Poolsuite", url: "https://poolsuite.net/" },
      { label: "Spotify", url: "https://www.spotify.com/" },
      { label: "SoundCloud", url: "https://soundcloud.com/" },
    ],
    fit: "reference",
    fitNote:
      "The optional ambient hum is the only audio here; Bandcamp's fan-first layout is an ethical commerce reference.",
  },
  {
    id: "purpose-32-entertainment",
    name: "Film & Entertainment",
    kind: "Purpose",
    aka: "Film studio, streaming, games, festivals",
    image: "purpose-32-entertainment.jpg",
    imageType: "live",
    credit: "Live capture: a24films.com (31 Dec 2026).",
    definition:
      "Studio, film and entertainment sites that lead with cinematic imagery and franchise worlds, then surface titles, tickets and streaming links.",
    signature: [
      "Cinematic trailer or hero",
      "Title grid with formats and dates",
      "World-building sub-brands",
      "Watch, tickets or streaming CTAs",
    ],
    bestFor:
      "Film studios, production companies, festivals, streaming and games.",
    watchOuts:
      "Video-heavy heroes and sound hurt accessibility and performance; title metadata is still required.",
    links: [
      { label: "A24", url: "https://a24films.com/" },
      { label: "MUBI", url: "https://mubi.com/" },
      { label: "The Criterion Collection", url: "https://www.criterion.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "A24's poster-as-identity approach can inspire the sealed note and certificate art direction.",
  },
  {
    id: "purpose-33-sports",
    name: "Sports & Fitness",
    kind: "Purpose",
    aka: "Team site, fitness app, activity tracker",
    image: "purpose-33-sports.jpg",
    imageType: "live",
    credit: "Live capture: strava.com (31 Dec 2026).",
    definition:
      "Activity and fan sites that combine stats, live results, training logs and community challenges with energetic brand imagery.",
    signature: [
      "Live scores, leaderboards or training stats",
      "Challenges and social proof",
      "Map, route or activity visualisation",
      "Join or trial CTA",
    ],
    bestFor:
      "Sports teams, leagues, fitness apps, tracking platforms and outdoor brands.",
    watchOuts:
      "Data-heavy dashboards need responsive tables and units; location data needs clear privacy controls.",
    links: [
      { label: "Strava", url: "https://www.strava.com/" },
      { label: "Nike", url: "https://www.nike.com/" },
      { label: "Premier League", url: "https://www.premierleague.com/" },
    ],
    fit: "reference",
    fitNote:
      "Not applicable; Strava shows how real user data and a single activity feed can anchor a homepage.",
  },
  {
    id: "purpose-34-sustainability",
    name: "Sustainability & Outdoors",
    kind: "Purpose",
    aka: "Outdoor brand, ethical commerce, climate nonprofit",
    image: "purpose-34-sustainability.jpg",
    imageType: "live",
    credit: "Live capture: patagonia.com (31 Dec 2026).",
    definition:
      "Purpose-driven commerce that pairs outdoor or field photography with material transparency, repair guides and activism.",
    signature: [
      "Landscape photography with product",
      "Materials, impact and supply-chain facts",
      "Repair and resale programmes",
      "Campaign or advocacy storytelling",
    ],
    bestFor:
      "Outdoor gear, organic goods, renewable energy and ethical brands.",
    watchOuts:
      "Greenwashing claims need verifiable evidence; heavy imagery and long impact stories must not obscure buying information.",
    links: [
      { label: "Patagonia", url: "https://www.patagonia.com/" },
      { label: "Ecosia", url: "https://www.ecosia.org/" },
      { label: "Greenpeace", url: "https://www.greenpeace.org/international/" },
    ],
    fit: "reference",
    fitNote:
      "Field-guide typography and landscape photography can inform chapter dividers; the project makes no sustainability claims.",
  },
  {
    id: "purpose-35-web3",
    name: "Web3 / Crypto",
    kind: "Purpose",
    aka: "Protocol site, DeFi, blockchain, NFT",
    image: "purpose-35-web3.jpg",
    imageType: "live",
    credit: "Live capture: ethereum.org (31 Dec 2026).",
    definition:
      "Protocol and crypto-product sites that explain a technical network, publish docs and developer resources, and guide users to wallets, apps or governance.",
    signature: [
      "Illustrated or conceptual network hero",
      "Docs, grants and ecosystem links",
      "Glossary for newcomers plus developer paths",
      "Community and governance CTAs",
    ],
    bestFor:
      "Protocols, layer-2 networks, DeFi apps, NFT projects and crypto infrastructure.",
    watchOuts:
      "Jargon and price hype exclude newcomers; security, scam warnings and regulatory disclaimers need prominence.",
    links: [
      { label: "Ethereum", url: "https://ethereum.org/en/" },
      { label: "Ethereum for developers", url: "https://ethereum.org/en/developers/" },
      { label: "Uniswap", url: "https://uniswap.org/" },
      { label: "Optimism", url: "https://www.optimism.io/" },
    ],
    fit: "reference",
    fitNote:
      "Not applicable; Ethereum's illustrated hero shows how abstract infrastructure can be made approachable.",
  },
  {
    id: "purpose-36-creator-commerce",
    name: "Creator Commerce",
    kind: "Purpose",
    aka: "Digital storefront, link-in-bio shop, indie maker",
    image: "purpose-36-creator-commerce.jpg",
    imageType: "live",
    credit: "Live capture: gumroad.com (31 Dec 2026).",
    definition:
      "Sites that let individuals sell digital products, memberships, links or services with minimal setup and a storefront that feels like its creator.",
    signature: [
      "Simple storefront and checkout",
      "Creator profile and story",
      "Digital delivery or licensing",
      "Audience email and analytics",
    ],
    bestFor:
      "Indie makers, writers, teachers, designers and community builders.",
    watchOuts:
      "Template sameness and transaction fees; custom domains and email ownership matter for longevity.",
    links: [
      { label: "Gumroad", url: "https://gumroad.com/" },
      { label: "Lemon Squeezy", url: "https://www.lemonsqueezy.com/" },
      { label: "Ko-fi", url: "https://ko-fi.com/" },
      { label: "Carrd", url: "https://carrd.co/" },
    ],
    fit: "reference",
    fitNote:
      "The gift is not for sale; the creator-storefront framing is a reminder that one person's voice can carry a whole site.",
  },
  {
    id: "purpose-37-workspace",
    name: "Workspace & Productivity",
    kind: "Purpose",
    aka: "Team workspace, docs app, project management",
    image: "purpose-37-workspace.jpg",
    imageType: "live",
    credit: "Live capture: notion.com (31 Dec 2026).",
    definition:
      "Productivity and collaboration app sites that demo docs, databases, AI helpers and templates inside a calm, work-focused interface.",
    signature: [
      "Product UI hero plus template gallery",
      "AI or automation feature blocks",
      "Integrations and security proof",
      "Free plan or trial CTA",
    ],
    bestFor:
      "Team workspaces, docs, project management, note-taking and collaboration tools.",
    watchOuts:
      "Feature sprawl and pricing complexity; a beautiful marketing site cannot substitute for clear onboarding.",
    links: [
      { label: "Notion", url: "https://www.notion.com/" },
      { label: "Linear", url: "https://linear.app/" },
      { label: "Slack", url: "https://slack.com/" },
    ],
    fit: "adjacent",
    fitNote:
      "The project's Console and workbench are single-user; Notion's calm template gallery is a useful reference for the Logbook index.",
  },
];
