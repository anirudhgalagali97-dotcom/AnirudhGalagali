/**
 * The web template gallery at /templates. One entry per design; "folder" is where its code lives
 * in Desktop/websites templates. Captures are in /public/templates: <slug>-1.webp, -2.webp ...
 * at 1440x900, and <slug>-m.webp at 520x1125 for the phone.
 */
export const TEMPLATE_CATEGORIES = [
  { id: "business", label: "Business websites", blurb: "Company and studio sites that explain the work and bring in enquiries." },
  { id: "launch", label: "App launch pages", blurb: "Pages that introduce a product and collect sign-ups before it ships." },
  { id: "shops", label: "Shops and cafés", blurb: "Small storefronts with a menu, a product shelf and a reason to visit." },
  { id: "creators", label: "Creator brands", blurb: "Personality-led sites for people who teach, post and sell online." },
  { id: "portfolios", label: "Portfolios", blurb: "Different ways to introduce one person and their work." },
  { id: "apps", label: "Web apps and tools", blurb: "Working interfaces: dashboards, trackers, libraries and a 3D booking flow." },
] as const;

export type TemplateCategoryId = (typeof TEMPLATE_CATEGORIES)[number]["id"];

export interface Template {
  slug: string;
  title: string;
  line: string;
  category: TemplateCategoryId;
  /** Who this design would suit. */
  bestFor: string;
  /** What is actually in the design. */
  features: string[];
  stack: string[];
  tint: string;
  /** Number of desktop shots. */
  shots: number;
  /** Has a phone shot worth showing. */
  phone: boolean;
  /** Hosted URL. An "Open live demo" link appears once this is set. */
  demo?: string;
}

export const TEMPLATES: Template[] = [
  // Business websites
  // folder: aarayana-events
  {
    slug: "aarayana-heritage",
    title: "Aarayana, Heritage",
    line: "Candle-lit event studio site in maroon and gold",
    category: "business",
    bestFor: "Wedding decorators, event planners and venues",
    features: ["Drifting petals in the hero", "Sideways-scrolling services", "Photo gallery", "Four-step process"],
    stack: ["Vite", "Three.js", "GSAP"],
    tint: "#c99a5b",
    shots: 4,
    phone: true,
  },
  // folder: aarayana-events-floral
  {
    slug: "aarayana-floral",
    title: "Aarayana, Floral",
    line: "The same studio in blush, lilac and daylight",
    category: "business",
    bestFor: "Florists, bridal studios and boutique venues",
    features: ["Full-bleed floral hero", "Glass detail cards", "Sideways-scrolling services", "Photo gallery"],
    stack: ["Vite", "Three.js", "GSAP"],
    tint: "#e08fb4",
    shots: 3,
    phone: true,
  },
  // folder: shreyas-instruments-website
  {
    slug: "shreyas-showroom",
    title: "Shreyas, Showroom",
    line: "Product-first industrial site with an exploded 3D board",
    category: "business",
    bestFor: "Manufacturers, suppliers and equipment dealers",
    features: ["Hover-to-explore machine line-up", "Product catalogue", "Scroll-driven 3D cutaway", "Service and quote requests"],
    stack: ["HTML", "CSS", "JavaScript"],
    tint: "#ff7a1a",
    shots: 3,
    phone: true,
  },
  // folder: shreyas-instruments-website-modern
  {
    slug: "shreyas-gauge",
    title: "Shreyas, Gauge",
    line: "Dark one-page version led by a live pressure gauge",
    category: "business",
    bestFor: "Engineering firms and B2B specialists",
    features: ["Animated gauge hero", "Filterable instrument grid", "Software report preview", "Company timeline"],
    stack: ["HTML", "CSS", "JavaScript"],
    tint: "#ff5a24",
    shots: 4,
    phone: true,
  },
  // folder: twofold-v2-next
  {
    slug: "twofold",
    title: "Twofold",
    line: "Loud orange agency site with toy-like 3D props",
    category: "business",
    bestFor: "Marketing agencies and small studios",
    features: ["3D shopfront hero", "Poster-size type", "Chat assistant demo", "Sideways-scrolling process"],
    stack: ["Next.js", "Three.js", "GSAP", "Tailwind"],
    tint: "#ff5a2c",
    shots: 3,
    phone: true,
  },
  // folder: aarna-labs-v5
  {
    slug: "aarna-labs",
    title: "Aarna Labs",
    line: "Black studio site fronted by a 3D robot",
    category: "business",
    bestFor: "AI studios, software companies and consultancies",
    features: ["Interactive Spline robot", "Service catalogue", "Industry cards", "Process section"],
    stack: ["Vite", "React", "Spline", "Tailwind"],
    tint: "#ff7a2e",
    shots: 3,
    phone: true,
  },

  // App launch pages
  // folder: fridzo-website
  {
    slug: "fridzo",
    title: "Fridzo",
    line: "Waitlist page where the tomato ripens as you scroll",
    category: "launch",
    bestFor: "Consumer apps about to launch",
    features: ["Floating food hero", "Waitlist form", "Scroll-told product story", "Food guide", "FAQ"],
    stack: ["HTML", "CSS", "JavaScript"],
    tint: "#ff5a3c",
    shots: 5,
    phone: true,
  },
  // folder: freshq-website
  {
    slug: "freshq",
    title: "FreshQ",
    line: "Warm, friendly app page with an interactive 3D phone",
    category: "launch",
    bestFor: "Lifestyle, food and wellness apps",
    features: ["3D phone that follows the cursor", "Three-step explainer", "Product showcase", "Feature grid"],
    stack: ["Vite", "React", "Three.js", "Tailwind"],
    tint: "#3c8a55",
    shots: 3,
    phone: true,
  },
  // folder: know-your-produce-vite
  {
    slug: "know-your-produce",
    title: "Know Your Produce",
    line: "Pastel food guide with fruit floating behind the page",
    category: "launch",
    bestFor: "Guides, directories and learning products",
    features: ["Floating 3D produce", "Search", "Category browsing", "Tips and myths cards"],
    stack: ["Vite", "React", "Three.js", "Tailwind"],
    tint: "#2f9a62",
    shots: 2,
    phone: true,
  },

  // Shops and cafes
  // folder: demo-decoction-and-co-coffee
  {
    slug: "decoction-and-co",
    title: "Decoction & Co.",
    line: "Slow, dark coffee-house page with a 3D steel tumbler",
    category: "shops",
    bestFor: "Cafés, roasters and small restaurants",
    features: ["Steaming 3D tumbler", "Story that lights up as you read", "Priced menu", "Sideways-scrolling process"],
    stack: ["Vite", "Three.js", "GSAP"],
    tint: "#b5793a",
    shots: 3,
    phone: false,
  },
  // folder: nimmatechbro-store
  {
    slug: "small-price-store",
    title: "Small Price Store",
    line: "Cream and forest storefront for digital downloads",
    category: "shops",
    bestFor: "Creators selling guides, templates or presets",
    features: ["Character-led hero", "Colour-blocked product cards", "How buying works", "Maker's story"],
    stack: ["Next.js", "React", "Three.js", "GSAP"],
    tint: "#d8a81c",
    shots: 3,
    phone: true,
  },

  // Creator brands
  // folder: nimmatechbro-v5
  {
    slug: "nimma-techbro",
    title: "Nimma TechBro",
    line: "Editorial creator site with a waving 3D host",
    category: "creators",
    bestFor: "Video creators and educators",
    features: ["Character hero", "3D reel carousel", "Product reveal", "Sound toggle"],
    stack: ["Vite", "Three.js", "GSAP"],
    tint: "#f2b705",
    shots: 3,
    phone: true,
  },
  // folder: nimmatechbro-v2-react
  {
    slug: "nimma-sunset",
    title: "Nimma, Sunset",
    line: "Cinematic hilltop opening, then quiet black pages",
    category: "creators",
    bestFor: "Creators, musicians and storytellers",
    features: ["Painted full-screen hero", "Hover-to-preview lists", "Draggable guide cards", "Chat-style contact"],
    stack: ["Vite", "React", "Motion", "Tailwind"],
    tint: "#e08a3c",
    shots: 3,
    phone: true,
  },
  // folder: nimmatechbro-nimma-os
  {
    slug: "nimma-os",
    title: "Nimma OS",
    line: "A playful desktop you explore by dragging windows",
    category: "creators",
    bestFor: "Brands that want visitors to play",
    features: ["Draggable windows", "App dock", "Day and night scenes", "Guide library", "Project form"],
    stack: ["Vite", "React", "Three.js", "GSAP"],
    tint: "#f0b01e",
    shots: 4,
    phone: true,
  },

  // Portfolios
  // folder: portfolio-sky-flight
  {
    slug: "sky-flight",
    title: "Idea, in Flight",
    line: "A paper plane that flies from morning to night",
    category: "portfolios",
    bestFor: "Freelancers with a story to tell",
    features: ["3D cloud sky", "Time of day follows the scroll", "Split-flap services board", "Aircraft-window gallery", "Boarding-pass contact"],
    stack: ["Vite", "Three.js", "GSAP", "Lenis"],
    tint: "#3f86e0",
    shots: 4,
    phone: true,
  },
  // folder: anirudh-portfolio-v4
  {
    slug: "sky-glass",
    title: "Sky Glass",
    line: "Glass panels over open sky, with a card that flips",
    category: "portfolios",
    bestFor: "Developers and product designers",
    features: ["Moving cloud background", "Holographic flip card", "Sideways project stage", "Case study pages"],
    stack: ["Next.js", "Three.js", "GSAP", "Tailwind"],
    tint: "#5aa2e8",
    shots: 3,
    phone: true,
  },
  // folder: anirudh-portfolio-v5
  {
    slug: "blueprint",
    title: "Blueprint",
    line: "The portfolio drawn as an engineer's plan",
    category: "portfolios",
    bestFor: "Engineers, architects and technical freelancers",
    features: ["Drafting grid and dimension lines", "Flip card", "Sideways project sheets", "Case study pages"],
    stack: ["Next.js", "Three.js", "GSAP", "Tailwind"],
    tint: "#3d74d8",
    shots: 3,
    phone: true,
  },
  // folder: portfolio-ag01-console
  {
    slug: "ag01-console",
    title: "AG/01 Console",
    line: "A 3D hardware console whose keys switch the work",
    category: "portfolios",
    bestFor: "Engineers and product people",
    features: ["Modelled 3D device", "Working keys and dial", "Live screen", "Spec-sheet panel"],
    stack: ["Vite", "Three.js", "GSAP"],
    tint: "#ff5a1f",
    shots: 2,
    phone: true,
  },
  // folder: portfolio-studio-pro
  {
    slug: "studio-pro",
    title: "Studio Pro",
    line: "Light, businesslike page led by a live product demo",
    category: "portfolios",
    bestFor: "Consultants and one-person studios",
    features: ["Animated order-system demo", "Services grid", "Work grid", "Process section"],
    stack: ["Vite", "GSAP"],
    tint: "#4a6cf0",
    shots: 3,
    phone: true,
  },
  // folder: portfolio-hero-index
  {
    slug: "hero-index",
    title: "Index",
    line: "Swiss-style list with previews that follow the cursor",
    category: "portfolios",
    bestFor: "Designers and studios who like type",
    features: ["Edge-to-edge name", "Service index", "Cursor-following previews", "Hero section only"],
    stack: ["Vite", "GSAP"],
    tint: "#8a8a84",
    shots: 2,
    phone: true,
  },
  // folder: portfolio-ai-designer-splitflap
  {
    slug: "split-flap",
    title: "Split-flap",
    line: "Departure-board lettering on bright orange",
    category: "portfolios",
    bestFor: "Creative technologists and motion designers",
    features: ["Full-screen split-flap name", "Flip-letter sections", "Featured project", "Sound toggle"],
    stack: ["Vite", "React", "GSAP", "Tailwind"],
    tint: "#ff4d0d",
    shots: 3,
    phone: true,
  },
  // folder: portfolio-systems-architect-vite
  {
    slug: "design-canvas",
    title: "Design Canvas",
    line: "A site that looks like the design file it came from",
    category: "portfolios",
    bestFor: "Design engineers and technical studios",
    features: ["Selection boxes and handles", "3D knot", "Live cursors", "Layer counter"],
    stack: ["Vite", "React", "Three.js", "GSAP"],
    tint: "#2f63ff",
    shots: 3,
    phone: true,
  },
  // folder: portfolio-windows98
  {
    slug: "windows-98",
    title: "Windows 98",
    line: "A synthwave desktop with icons, windows and a Start menu",
    category: "portfolios",
    bestFor: "Anyone who misses 1998",
    features: ["Desktop icons", "Draggable windows", "Start menu and taskbar", "Paint and Notepad"],
    stack: ["Vite", "React", "Tailwind"],
    tint: "#e0318c",
    shots: 2,
    phone: true,
  },

  // Web apps and tools
  // folder: chinnaswamy-stadium-3d-ticketing
  {
    slug: "stadium-3d",
    title: "Stadium 3D",
    line: "Fly around a cricket ground and pick your seat",
    category: "apps",
    bestFor: "Venues, ticketing and events",
    features: ["3D stadium", "Fly-to-stand camera", "Seat list with prices", "Ticket checkout screen"],
    stack: ["Vite", "React", "Three.js", "GSAP"],
    tint: "#4aa36a",
    shots: 2,
    phone: false,
  },
  // folder: crickboys-cricket-scoring
  {
    slug: "crickboys",
    title: "CrickBoys",
    line: "Pocket cricket scorer with match analytics",
    category: "apps",
    bestFor: "Sports clubs and local leagues",
    features: ["Ball-by-ball scoring", "Momentum and worm charts", "Teams and players", "Works offline"],
    stack: ["Vite", "React"],
    tint: "#7a5cff",
    shots: 3,
    phone: true,
  },
  // folder: preserva-app
  {
    slug: "preserva",
    title: "Preserva",
    line: "Kitchen dashboard that says what to eat first",
    category: "apps",
    bestFor: "Home, food and inventory products",
    features: ["Daily timeline", "Pantry view", "Storage guide", "Savings summary"],
    stack: ["Next.js", "React", "Tailwind"],
    tint: "#0f9d6c",
    shots: 3,
    phone: true,
  },
  // folder: forge-muscle-tracker
  {
    slug: "forge",
    title: "Forge",
    line: "Calm training planner for a 12-week programme",
    category: "apps",
    bestFor: "Fitness coaches and habit products",
    features: ["Daily targets", "Nutrition log", "Weekly plan", "Body and progress views"],
    stack: ["HTML", "CSS", "JavaScript"],
    tint: "#5c8a12",
    shots: 3,
    phone: true,
  },
  // folder: links-library-dashboard
  {
    slug: "links-library",
    title: "Links Library",
    line: "Searchable shelf for saved tools and links",
    category: "apps",
    bestFor: "Resource hubs and internal directories",
    features: ["Instant search", "Side filters", "Colour-coded cards", "Sorting"],
    stack: ["HTML", "CSS", "JavaScript"],
    tint: "#2f5bd8",
    shots: 2,
    phone: true,
  },
  // folder: nimmatechbro-radar-github-links
  {
    slug: "radar",
    title: "Radar",
    line: "Dark leaderboard of open-source projects",
    category: "apps",
    bestFor: "Data-led directories and communities",
    features: ["Quick jump search", "Ranked list with trends", "Topic filters", "Saved items"],
    stack: ["Vite", "React", "Three.js", "Supabase"],
    tint: "#c9a227",
    shots: 2,
    phone: true,
  },
];

export const templateShot = (slug: string, n: number | "m") => `/templates/${slug}-${n}.webp`;
