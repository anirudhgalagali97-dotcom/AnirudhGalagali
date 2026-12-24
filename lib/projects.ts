/** One project: a row on its discipline’s page, which opens to the full story. */
export interface ProjectData {
  id: string;
  title: string;
  tagline: string;
  role: string;
  status: string;
  contribution: string;
  image: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  glow: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { value: string; label: string; hint: string }[];
  highlights: string[];
  tech: string[];
  architecture: string[];
  /** Live address, shown as a button on the case study. */
  link?: { href: string; label: string };
  /** Real captures of the work, grouped into the "Real screens" section. */
  gallery?: ShotGroup[];
}

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export interface ShotGroup {
  title: string;
  note: string;
  kind: "phone" | "screen";
  shots: Shot[];
}

const phone = (src: string, alt: string, caption: string): Shot => ({
  src: `/work/${src}.webp`,
  width: 720,
  height: 1538,
  alt,
  caption,
});
const site = (src: string, alt: string, caption: string): Shot => ({
  src: `/work/${src}.webp`,
  width: 1800,
  height: 1125,
  alt,
  caption,
});
const desktop = (src: string, alt: string, caption: string): Shot => ({
  src: `/work/${src}.webp`,
  width: 1900,
  height: 1008,
  alt,
  caption,
});

const PROJECTS: ProjectData[] = [
  {
    id: "fridzo",
    title: "Fridzo",
    tagline: "A kitchen app that tells your household what to use before it spoils",
    role: "Product Design, UI/UX & Full-Stack",
    status: "Android App · v1.0.0",
    contribution:
      "The whole product: idea, UI/UX, the React Native app, the Supabase backend, the food and recipe content, testing on a real phone, and the launch website.",
    image: "/work/fridzo-home.webp",
    accent: "#c8321f",
    accentBg: "rgba(200, 50, 31, 0.08)",
    accentBorder: "rgba(200, 50, 31, 0.25)",
    glow: "rgba(200, 50, 31, 0.35)",
    summary:
      "Fridzo is an India-first kitchen app for Android. Add what you buy, and it estimates how long each item lasts, then nudges you at the right moment to use it, cook it, freeze it or buy it again.",
    challenge:
      "Homes throw away coriander, curd, bread and paneer mostly because people forget what is at the back of the fridge. Two people buy the same thing, plans change, and nobody reads the date on the packet.",
    solution:
      "An app that sorts the kitchen by what has to go first: past date, use today, this week and fresh. It suggests dishes from what is already at home, fills the shopping list as food runs out, and keeps reminders few and useful.",
    metrics: [
      { value: "419", label: "Foods in the guide", hint: "Season, storage and ripeness for each one" },
      { value: "78", label: "Built-in recipes", hint: "Everyday Indian dishes that use things up" },
      { value: "Offline", label: "No account needed", hint: "Google sign-in adds backup and sync" },
    ],
    highlights: [
      "Tap-to-add foods with sensible amounts, storage and shelf-life already filled in",
      "Search that forgives spelling and understands Hindi names like bhindi and pyaz",
      "Recipes you can cook now, or that are short by just one named ingredient",
      "Swipe, pick several and undo, so keeping the list up to date takes seconds",
    ],
    tech: ["React Native", "Expo", "TypeScript", "Supabase", "Zustand", "Reanimated"],
    architecture: [
      "Mobile app: Expo and React Native in TypeScript, with light and dark themes",
      "Local first: The kitchen is stored on the phone, so everything works without internet",
      "Backup and sync: Supabase with Google sign-in, hosted in Mumbai, with row-level security on every table",
      "Reminders: Local notifications with a daily limit and quiet hours",
    ],
    link: { href: "https://fridzo.pages.dev", label: "Visit the Fridzo website" },
    gallery: [
      {
        title: "On the phone",
        note: "Captured from the app on Android. The kitchen shown is test data.",
        kind: "phone",
        shots: [
          phone("fridzo-home", "Fridzo home screen with a kitchen summary and food to use this week", "Home, sorted by what to use first"),
          phone("fridzo-kitchen", "Fridzo kitchen list grouped into this week and fresh", "Everything in the kitchen"),
          { ...phone("fridzo-item", "Fridzo page for milk with dates, quantity and storage advice", "One food, with its dates"), width: 600, height: 1275 },
          phone("fridzo-guide", "Fridzo food guide showing foods in season", "The food guide"),
          phone("fridzo-pick-bar", "Fridzo kitchen with paneer selected and actions for used, wasted, move and remove", "Pick several, act once"),
        ],
      },
    ],
  },
  {
    id: "cattleco",
    title: "CattleCo",
    tagline: "A WhatsApp assistant that takes the order, collects payment and sends the receipt",
    role: "AI & Automation Engineer",
    status: "n8n · 4 Workflows",
    contribution:
      "Designed and built all four n8n workflows: the AI assistant, the order rules, the Razorpay payment link and confirmation, and the Google Sheets database behind them.",
    image: "",
    accent: "#086bd9",
    accentBg: "rgba(8, 107, 217, 0.08)",
    accentBorder: "rgba(8, 107, 217, 0.25)",
    glow: "rgba(8, 107, 217, 0.35)",
    summary:
      "CattleCo is a dairy brand in Bengaluru that sells A2 milk, paneer and ghee. This system lets a customer order, pay and get a receipt without leaving WhatsApp, while every order is saved for the team.",
    challenge:
      "Orders arrived as scattered WhatsApp chats, with customer lists and deliveries tracked by hand. As orders grow, that means slow replies, missed details and no clear record of who has paid.",
    solution:
      "Four connected n8n workflows. AI handles the conversation only. Prices, GST, order numbers and payments follow fixed rules, so the total is always calculated the same way.",
    metrics: [
      { value: "4", label: "Connected workflows", hint: "Chat, order, payment and receipt" },
      { value: "23", label: "Nodes", hint: "Each one does a single clear job" },
      { value: "Auto", label: "Payment to receipt", hint: "Order marked paid and PDF sent" },
    ],
    highlights: [
      "Recognises returning customers by their WhatsApp number",
      "Answers product questions and takes orders or subscription requests",
      "Checks stock, adds GST and asks the customer to confirm before saving",
      "Creates a Razorpay payment link, then sends a PDF receipt once it is paid",
    ],
    tech: ["n8n", "WhatsApp API", "OpenAI GPT-4o", "Google Sheets", "Razorpay", "Webhooks"],
    architecture: [
      "Conversation: An AI agent with memory understands the message and chooses a tool",
      "Business rules: Code and IF nodes handle stock, price, GST and order numbers",
      "Database: Google Sheets tabs for customers, products, orders, order items and subscriptions",
      "Payments: Razorpay links and a separate webhook workflow that confirms each payment",
    ],
  },
  {
    id: "shreyas-instrument",
    title: "Shreyas QC Lab",
    tagline: "Windows software that reads a testing machine live and prints the certificate",
    role: "Software Engineer",
    status: "Windows Software · v1.0.0",
    contribution:
      "Designed and built the full desktop application: the live machine link, automatic capture, grading, database, user roles, reports, installer and user manual.",
    image: "/work/qc-live.webp",
    accent: "#e2701f",
    accentBg: "rgba(226, 112, 31, 0.08)",
    accentBorder: "rgba(226, 112, 31, 0.25)",
    glow: "rgba(226, 112, 31, 0.35)",
    summary:
      "Quality-control software made for Shreyas Instruments testing machines. It reads the machine’s digital indicator live, records each sample, grades it PASS or FAIL against the customer’s specification, and prints a test certificate.",
    challenge:
      "The earlier software dated from 2009. It handled bursting strength only, read the port once a second, needed an operator to press Stop, relied on SQL Server and Crystal Reports, and stored passwords as plain text.",
    solution:
      "One installer with nothing else to set up. The screen shows a continuous reading and load curve, captures the peak automatically when the sample bursts, works out the average, deviation and bursting factor, and produces an A4 report as PDF, Excel or print.",
    metrics: [
      { value: "10", label: "Test types", hint: "Bursting, crush, compression, tensile and more" },
      { value: "3", label: "User roles", hint: "Service engineer, administrator and operator" },
      { value: "Auto", label: "Peak capture", hint: "Records the reading when the sample bursts" },
    ],
    highlights: [
      "Live digital readout and load curve, with each sample captured automatically",
      "PASS or FAIL graded against the limits saved for each product",
      "Tensile tests that read load and elongation from two indicators at once",
      "A4 certificates, Excel export, test history, analytics and one-click backup",
    ],
    tech: ["Electron", "React", "TypeScript", "SQLite", "Serial Port", "Vite"],
    architecture: [
      "Machine link: Reads the indicator over RS-232 or USB-serial, with a built-in simulator for demos and training",
      "Test engine: Peak detection, unit conversion, averages, deviation and grading",
      "Data: One local SQLite file on the lab computer, with hashed passwords and an audit log",
      "Reports: Finished tests are frozen, so an old certificate always prints the same",
    ],
    gallery: [
      {
        title: "Inside the software",
        note: "Captured from the software in simulator mode, with a demo company and customer.",
        kind: "screen",
        shots: [
          desktop("qc-live", "Live bursting strength test with digital readout, load curve and a PASS result", "Live test with automatic capture and PASS or FAIL"),
          desktop("qc-curves", "Four tensile samples, each with its own load and elongation graph", "Tensile test, one curve per sample"),
          desktop("qc-report", "Bursting strength test report with sample readings and compliance status", "The printed test certificate"),
          desktop("qc-analytics", "Analytics screen with pass rate, average and trend for a product", "Trends for one product"),
          desktop("qc-setup", "New test form with instrument, customer, product and specification", "Setting up a new test"),
        ],
      },
    ],
  },
  {
    id: "nimmatechbro-web",
    title: "NimmaTechBro",
    tagline: "The home of a creator who explains AI tools simply, led by a 3D character who waves hello",
    role: "Web Designer & Frontend Engineer",
    status: "Creator Brand Site",
    contribution:
      "The whole site: the idea, design, 3D, motion and sound, and the complete frontend build.",
    image: "/work/ntb-hero.webp",
    accent: "#2563eb",
    accentBg: "rgba(37, 99, 235, 0.08)",
    accentBorder: "rgba(37, 99, 235, 0.25)",
    glow: "rgba(37, 99, 235, 0.35)",
    summary:
      "NimmaTechBro is a Bengaluru creator who shows AI tools that save real hours and explains them simply. His site brings the reels, the free guides and the shop together in one place that feels like him.",
    challenge:
      "Most creator pages are a photo and a list of links. This one had to feel like a person within seconds, someone you’d want to follow, and still lead visitors to the reels and guides.",
    solution:
      "A character who waves, then puts on his headphones as you scroll. After him come a turning ribbon of the most watched reels and a desk of free guides you can pick up and drag around.",
    metrics: [
      { value: "3D", label: "Character and reels", hint: "Three.js, moved by scroll and cursor" },
      { value: "Drag", label: "Free guides on a desk", hint: "Pick one up and look around" },
      { value: "Mobile", label: "Its own phone layout", hint: "Rearranged for small screens" },
    ],
    highlights: [
      "A character intro controlled by your scroll, playing forwards and backwards",
      "The most watched reels on a 3D ribbon that turns as you move",
      "A desk of free guides you can pick up and drag",
      "Small sounds, and a calmer version for people who prefer less motion",
    ],
    tech: ["Three.js", "GSAP", "Lenis", "TypeScript", "Vite"],
    architecture: [
      "Build: TypeScript and Vite, with no page framework",
      "3D: Three.js draws the hero and the ribbon of reels",
      "Motion: Lenis smooth scrolling tied to GSAP scroll timelines",
      "Loading: The page appears even if a script fails to start",
    ],
    gallery: [
      {
        title: "On desktop",
        note: "Captured from the finished build.",
        kind: "screen",
        shots: [
          site("ntb-hero", "NimmaTechBro home page with a waving 3D character holding a steel tumbler", "The opening, where he waves hello"),
          site("ntb-reels", "A ribbon of reels standing in a dark room", "Most watched reels on a 3D ribbon"),
          site("ntb-tools", "Free guides laid out on a desk under the words Free, always", "Free guides you can drag around"),
        ],
      },
      {
        title: "On mobile",
        note: "The same site on a phone.",
        kind: "phone",
        shots: [
          { ...phone("ntb-mobile", "NimmaTechBro home page on a phone", "The opening"), height: 1558 },
          { ...phone("ntb-mobile-reels", "Most watched reels on a phone", "Most watched reels"), height: 1558 },
          { ...phone("ntb-mobile-tools", "A stack of free guides on a phone", "The desk of free guides"), height: 1558 },
          { ...phone("ntb-mobile-contact", "Contact page as a chat with quick replies", "Contact, as a short chat"), height: 1558 },
        ],
      },
    ],
  },
  {
    id: "fridzo-web",
    title: "Fridzo",
    tagline: "The launch site for the kitchen app, with food you can move and a tomato that ripens as you scroll",
    role: "Web Designer & Frontend Engineer",
    status: "App Launch Site · Live",
    contribution:
      "Design, 3D, motion and the complete frontend build, plus the waitlist behind it.",
    image: "/work/fzsite-hero.webp",
    accent: "#c8321f",
    accentBg: "rgba(200, 50, 31, 0.08)",
    accentBorder: "rgba(200, 50, 31, 0.25)",
    glow: "rgba(200, 50, 31, 0.35)",
    summary:
      "Fridzo’s website introduces the kitchen app before it launches. It shows why food gets wasted, walks through the app, and collects a waitlist, all told through scrolling.",
    challenge:
      "App landing pages tend to look the same: a phone, three features and a button. This one had to make people think of their own kitchen first, with food that looks close enough to pick up.",
    solution:
      "Floating food you can move, a phone that walks through the app step by step, and a freshness clock where a tomato ripens day by day while the page turns from green to red.",
    metrics: [
      { value: "3D", label: "Food you can move", hint: "It floats, and reacts to your cursor or tap" },
      { value: "3", label: "Stages of freshness", hint: "Fresh, this week and use today" },
      { value: "Live", label: "Working waitlist", hint: "With unsubscribe built in" },
    ],
    highlights: [
      "An opening where food floats around the headline and moves when you touch it",
      "A phone that explains the app one step at a time as you scroll",
      "A freshness clock that turns the page from green to red",
      "A guide to where each food keeps best: shelf, fridge or freezer",
    ],
    tech: ["HTML", "CSS", "JavaScript", "Three.js", "GSAP", "Lenis", "Supabase"],
    architecture: [
      "Build: Hand-written HTML, CSS and JavaScript, hosted on Cloudflare Pages",
      "3D: Three.js for the floating food",
      "Motion: Lenis smooth scrolling tied to GSAP scroll timelines",
      "Waitlist: The form saves sign-ups through a Supabase function",
    ],
    link: { href: "https://fridzo.pages.dev", label: "Visit the live site" },
    gallery: [
      {
        title: "On desktop",
        note: "Captured from the live site at fridzo.pages.dev.",
        kind: "screen",
        shots: [
          site("fzsite-hero", "Fridzo home page reading Eat it before it’s gone, with floating food", "The opening, with food you can move"),
          site("fzsite-app", "Fridzo website section showing the app on a phone", "The app, explained step by step"),
          site("fzsite-clock", "Fridzo website freshness section with ripe tomatoes on a red page", "The freshness clock"),
        ],
      },
      {
        title: "On mobile",
        note: "The same site on a phone.",
        kind: "phone",
        shots: [
          { ...phone("fzsite-mobile", "Fridzo home page on a phone", "The opening"), height: 1558 },
          { ...phone("fzsite-mobile-clock", "Fridzo freshness clock on a phone, with green tomatoes card for Monday", "The freshness clock"), height: 1558 },
          { ...phone("fzsite-mobile-storage", "Where to keep tomatoes: shelf, fridge or freezer", "Where each food keeps best"), height: 1558 },
          { ...phone("fzsite-mobile-guide", "Fridzo food guide with mango, paneer, avocado and more", "The food guide"), height: 1558 },
        ],
      },
    ],
  },
  {
    id: "starscope",
    title: "StarScope",
    tagline: "Reads a software project for you and explains it, using AI that runs on your own computer",
    role: "AI Engineer",
    status: "Local AI Web App",
    contribution:
      "The FastAPI service, the prompt, the checks on every answer and the React dashboard. My other AI work includes chatbots, RAG assistants and API-backed tools for Vortex - Smartify AI and PakkaHisab.",
    image: "",
    accent: "#c9920a",
    accentBg: "rgba(201, 146, 10, 0.08)",
    accentBorder: "rgba(201, 146, 10, 0.25)",
    glow: "rgba(201, 146, 10, 0.35)",
    summary:
      "StarScope goes through the projects you’ve starred on GitHub and tells you what each one is, what it solves and how hard it is to learn. The language model runs locally, so there is no AI bill and no cloud AI involved.",
    challenge:
      "Saving a project takes one click. Months later you have a long list of names and no memory of why. Reading every README again takes hours, and a general chatbot answers in a different shape each time.",
    solution:
      "One request per project. The app sends the README and project details to a local Llama model, asks for fixed fields, then checks the reply before it reaches the screen. A wrong label is replaced and a broken reply is reported instead of shown.",
    metrics: [
      { value: "8", label: "Fields per project", hint: "Always the same ones, so projects can be compared" },
      { value: "8B", label: "Local model", hint: "Llama 3.1, running through Ollama" },
      { value: "0", label: "Cloud AI calls", hint: "The model runs on the same computer" },
    ],
    highlights: [
      "Lists your starred GitHub projects and analyses any of them on request",
      "Explains each project twice: once for beginners, once for developers",
      "Rates difficulty and type from a fixed list, never free text",
      "Shows a clear error when GitHub, the model or its reply goes wrong",
    ],
    tech: ["Python", "FastAPI", "Ollama", "Llama 3.1", "React", "TypeScript"],
    architecture: [
      "Source: GitHub’s API supplies the project details, topics and README",
      "Model: Llama 3.1 8B through Ollama, with one strict prompt and temperature 0",
      "Checks: Reply parsed as JSON, missing fields filled, labels limited to an allowed list",
      "Interface: A React and TypeScript dashboard on top of a FastAPI service",
    ],
  },
];

const pick = (...ids: string[]) => ids.map((id) => PROJECTS.find((p) => p.id === id)!);

export interface Discipline {
  /** The address: /work/<id> */
  id: string;
  title: string;
  /** The usual tools for this kind of work, shown in the lists in place of project names. */
  stack: string[];
  /** On Home: what was built, in one plain sentence. */
  line: string;
  /** On Home: the three tools that say the most. */
  tools: string[];
  /** The picture in the lists, if not the first project’s: an id for `ProjectVisual`. */
  cover?: string;
  /** The first one lends its picture and colour to the lists. */
  projects: ProjectData[];
  /** Adds a row that leads to the gallery at /templates. */
  templates?: boolean;
}

/** What /work and the Home cards list. To add a project: write it above, then name it here. */
export const DISCIPLINES: Discipline[] = [
  { id: "app-development", title: "App Development", stack: ["React Native", "Expo", "TypeScript", "Supabase"], line: "A kitchen app that tells your household what to use before it spoils", tools: ["React Native", "Expo", "Supabase"], projects: pick("fridzo") },
  { id: "automation", title: "Automation", stack: ["n8n", "WhatsApp API", "Webhooks", "Razorpay"], line: "Takes orders on WhatsApp, collects payment and sends the receipt", tools: ["n8n", "WhatsApp API", "Razorpay"], projects: pick("cattleco") },
  { id: "software-engineering", title: "Software Engineering", stack: ["Electron", "React", "TypeScript", "SQLite"], line: "Reads a lab testing machine live and prints the certificate", tools: ["Electron", "React", "SQLite"], projects: pick("shreyas-instrument") },
  { id: "website-development", title: "Website Development", stack: ["Three.js", "GSAP", "TypeScript", "Vite"], line: "A creator’s home and an app launch, each with its own character", tools: ["Three.js", "GSAP", "Vite"], cover: "websites", projects: pick("nimmatechbro-web", "fridzo-web"), templates: true },
  { id: "ai-development", title: "AI Development", stack: ["Python", "FastAPI", "Ollama", "Llama 3.1"], line: "Explains your saved GitHub projects, using AI on your own computer", tools: ["Python", "FastAPI", "Llama 3.1"], projects: pick("starscope") },
];

/** One line of tools; it only breaks after a dot, never inside a name. */
export const stackLine = (d: Discipline) => d.stack.map((t) => t.replace(/ /g, "\u00a0")).join("\u00a0· ");

/** Rows on each discipline’s page: the ones without a project yet read "Next project". Set to 0 to hide them. */
export const PROJECT_SLOTS = 3;
