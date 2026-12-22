/** Portfolio case studies shown on /work and /work/[id]. */
export interface ProjectData {
  id: string;
  number: string;
  title: string;
  tagline: string;
  category: string;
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
}

export const PROJECTS: ProjectData[] = [
  {
    id: "fridzo",
    number: "01",
    title: "Fridzo",
    tagline: "Meal planning mobile app designed to reduce household food wastage",
    category: "App Development",
    role: "Product Design, UI/UX & Full-Stack",
    status: "Mobile App",
    contribution:
      "End-to-end product design, UI/UX flows, mobile frontend implementation and backend API integration.",
    image: "/projects/friendly-reminders.svg",
    accent: "#16a34a",
    accentBg: "rgba(22, 163, 74, 0.08)",
    accentBorder: "rgba(22, 163, 74, 0.25)",
    glow: "rgba(22, 163, 74, 0.35)",
    summary:
      "A practical mobile application that helps households track what is already in the fridge, plan meals around expiring ingredients, and cut down everyday food waste.",
    challenge:
      "Households routinely forget what ingredients they already own, buy duplicates, and throw away perishable food simply because meal planning feels disconnected from actual kitchen inventory.",
    solution:
      "Designed and built a clean, approachable mobile experience connecting pantry/fridge tracking with smart meal planning and expiry reminders — backed by structured data sync and simple daily workflows.",
    metrics: [
      { value: "App", label: "Platform Focus", hint: "Designed for quick daily kitchen use" },
      { value: "UI/UX", label: "Product Craft", hint: "Low-friction inventory & meal flows" },
      { value: "API", label: "Backend Sync", hint: "Structured storage & real-time updates" },
    ],
    highlights: [
      "Intuitive fridge and pantry inventory flow with clear freshness states",
      "Meal planning built around ingredients already on hand",
      "Timely expiry reminders before perishable items go to waste",
      "Clean UI/UX implementation connected to a reliable backend API",
    ],
    tech: ["Mobile App", "React Native", "TypeScript", "UI/UX Design", "Backend API", "Database"],
    architecture: [
      "Mobile Interface: Touch-first screens for fast logging, browsing and meal selection",
      "State & Sync Layer: Predictable data flow keeping inventory and meal lists in sync",
      "Backend API: Structured endpoints for items, recipes, schedules and reminders",
      "Notification Logic: Calm, expiry-aware alerts designed to prompt action without noise",
    ],
  },
  {
    id: "cattleco",
    number: "02",
    title: "CattleCo",
    tagline: "WhatsApp automation, CRM, orders and payment workflows for business",
    category: "AI & Automation",
    role: "AI & Automation Engineer",
    status: "Automation System",
    contribution:
      "Designed and implemented WhatsApp conversational flows, CRM customer management, order routing and payment workflow automation.",
    image: "/projects/packetexpert.svg",
    accent: "#086bd9",
    accentBg: "rgba(8, 107, 217, 0.08)",
    accentBorder: "rgba(8, 107, 217, 0.25)",
    glow: "rgba(8, 107, 217, 0.35)",
    summary:
      "An end-to-end business automation system that handles customer inquiries, order capture, CRM tracking and payment workflows directly over WhatsApp.",
    challenge:
      "Managing customer orders manually through scattered WhatsApp chats caused slow replies, missed order details, inconsistent follow-ups and time-consuming manual status tracking.",
    solution:
      "Built an automated workflow connecting WhatsApp messaging directly to customer records, structured order processing, payment status tracking and automated notifications — turning chaotic chat threads into a dependable operating pipeline.",
    metrics: [
      { value: "WhatsApp", label: "Customer Channel", hint: "Guided inquiry & order capture" },
      { value: "CRM", label: "Customer Tracking", hint: "Centralized history & order status" },
      { value: "Auto", label: "Order & Payments", hint: "Connected notifications & follow-ups" },
    ],
    highlights: [
      "Automated WhatsApp chatbot flows for inquiries, product details and ordering",
      "Centralized CRM tracking customer profiles, past orders and follow-up status",
      "Structured order processing eliminating manual copy-paste errors",
      "Connected payment confirmation and automated notification workflows",
    ],
    tech: ["n8n", "WhatsApp API", "CRM Integration", "Webhooks", "Order Processing", "Payment Workflows"],
    architecture: [
      "Messaging Layer: WhatsApp Business webhook handling incoming customer messages",
      "Automation Engine: n8n workflows routing intent, validation and state transitions",
      "CRM & Order Store: Structured customer profiles linked cleanly to every order",
      "Payment & Alerts: Event-driven status updates, receipts and internal notifications",
    ],
  },
  {
    id: "shreyas-instrument",
    number: "03",
    title: "Shreyas Instrument Software",
    tagline: "Reliable lab testing, limit validation and certificate printing software",
    category: "Software Engineering",
    role: "Software Engineer",
    status: "Lab Software",
    contribution:
      "Built reliable indicator data reading, customer/product test workflows, automatic averaging, PASS/FAIL limit validation and certificate printing with focus on zero lost tests.",
    image: "/projects/sonet-expert.svg",
    accent: "#0d9488",
    accentBg: "rgba(13, 148, 136, 0.08)",
    accentBorder: "rgba(13, 148, 136, 0.25)",
    glow: "rgba(13, 148, 136, 0.35)",
    summary:
      "Quality-control lab software for machines that break box, paper, fabric or wire samples — reading force straight from the machine's indicator, calculating averages, judging PASS or FAIL against product limits, and printing official certificates.",
    challenge:
      "In a physical testing lab, a single misread number or lost test record invalidates an entire batch certificate. Operators need a straightforward flow where machine readings are captured accurately, saved reliably and checked consistently against each customer's product specification.",
    solution:
      "Engineered a dependable operator workflow: pick the customer and product, run each sample while reading force directly from the indicator, automatically compute the average, validate PASS or FAIL against stored product limits, safely persist every test record, and generate clean printable certificates.",
    metrics: [
      { value: "4", label: "Material Types", hint: "Box, paper, fabric & wire testing" },
      { value: "Live", label: "Indicator Capture", hint: "Reads force directly from machine" },
      { value: "PASS/FAIL", label: "Auto Validation", hint: "Checked against product limits & printed" },
    ],
    highlights: [
      "Direct force reading from the testing machine's indicator hardware",
      "Simple operator workflow: select customer, select product, run samples",
      "Automatic average calculation and strict PASS / FAIL limit verification",
      "Safe record persistence and clean printable test certificates to prevent lost data",
    ],
    tech: ["Python", "Hardware Indicator I/O", "Validation Logic", "Database Persistence", "Certificate Printing", "Desktop UI"],
    architecture: [
      "Hardware Interface: Reads live force measurements reliably from the machine indicator",
      "Test Workflow: Operator-guided customer, product and multi-sample session state",
      "Calculation Engine: Accurate averaging and PASS/FAIL evaluation against product limits",
      "Persistence & Output: Durable local storage protecting every test run + printable certificate generator",
    ],
  },
  {
    id: "nimmatechbro-web",
    number: "04",
    title: "NimmaTechBro & Portfolio",
    tagline: "Modern web design, Three.js 3D interactions and frontend engineering",
    category: "Website Development",
    role: "Web Designer & Frontend Engineer",
    status: "Live Web",
    contribution:
      "Designed and engineered the visual system, interactive 3D WebGL scenes, motion choreography, responsive layouts and full frontend build.",
    image: "/projects/nimma-tech-bro.svg",
    accent: "#2563eb",
    accentBg: "rgba(37, 99, 235, 0.08)",
    accentBorder: "rgba(37, 99, 235, 0.25)",
    glow: "rgba(37, 99, 235, 0.35)",
    summary:
      "Modern, responsive web experiences showcasing NimmaTechBro and this personal portfolio — combining crisp typography, custom WebGL shaders, interactive 3D business card physics and smooth scroll choreography.",
    challenge:
      "Most developer and creator websites blur together into generic templates. The goal was to build fast, distinctive web experiences where visual polish, interactive 3D and motion feel intentional and support the content rather than distracting from it.",
    solution:
      "Crafted bespoke React and TypeScript interfaces powered by custom GLSL sky shaders, Three.js 3D card rendering, GSAP scroll choreography, responsive Tailwind CSS architecture and disciplined accessibility fallbacks.",
    metrics: [
      { value: "3D", label: "WebGL & Shaders", hint: "Custom Three.js card & GLSL sky" },
      { value: "60fps", label: "Motion Craft", hint: "GSAP ScrollTrigger & smooth Lenis" },
      { value: "100%", label: "Responsive UI", hint: "Built for desktop & mobile screens" },
    ],
    highlights: [
      "Custom WebGL cloud shader and interactive Three.js holographic business card",
      "Cohesive visual design system with crisp typography and glass surfaces",
      "Smooth scroll-driven reveals, micro-interactions and reduced-motion fallbacks",
      "Fast static-prerendered Next.js, React, TypeScript and Tailwind CSS architecture",
    ],
    tech: ["React", "Next.js", "TypeScript", "Three.js", "Tailwind CSS", "GSAP"],
    architecture: [
      "UI System: Reusable glass, typography and motion primitives in Tailwind CSS",
      "3D & Shaders: Lightweight Three.js card stage + custom GLSL fragment backdrop",
      "Motion Layer: GSAP timelines, ScrollTrigger reveals and Lenis smooth scrolling",
      "App Delivery: Static-prerendered Next.js routes with self-hosted variable fonts",
    ],
  },
  {
    id: "ai-systems",
    number: "05",
    title: "AI Development & RAG",
    tagline: "AI chatbots, LLM integrations, RAG pipelines and business tools",
    category: "AI Development",
    role: "AI & Automation Engineer",
    status: "Vortex · Smartify AI · PakkaHisab",
    contribution:
      "Architected Python LLM pipelines, retrieval-augmented generation (RAG) workflows, vector indexing, LangGraph orchestration and FastAPI integrations.",
    image: "/projects/packetexpert.svg",
    accent: "#7c3aed",
    accentBg: "rgba(124, 58, 237, 0.08)",
    accentBorder: "rgba(124, 58, 237, 0.25)",
    glow: "rgba(124, 58, 237, 0.35)",
    summary:
      "Practical AI systems built for real business workflows — including work across Vortex - Smartify AI and PakkaHisab — spanning chatbots, RAG knowledge assistants, LLM orchestration and API-backed internal tools.",
    challenge:
      "Generic off-the-shelf chat prompts hallucinate, lack access to private business documents and fail to connect reliably to operational tools. Businesses need grounded, structured AI systems that answer accurately and plug directly into real workflows.",
    solution:
      "Built Python and FastAPI services combining LangChain/LangGraph orchestration, vector databases for semantic retrieval (RAG), and clean cloud or local LLM integrations — focused on predictable outputs and maintainable code.",
    metrics: [
      { value: "RAG", label: "Grounded Answers", hint: "Document retrieval via vector DBs" },
      { value: "Graph", label: "AI Orchestration", hint: "Structured LangGraph agent flows" },
      { value: "FastAPI", label: "Production APIs", hint: "Clean Python backend integration" },
    ],
    highlights: [
      "AI chatbots and intelligent assistants grounded in business knowledge",
      "End-to-end RAG ingestion, chunking, embedding and vector retrieval pipelines",
      "Multi-step LLM orchestration using LangChain and LangGraph",
      "Flexible cloud and local LLM integrations exposed through FastAPI services",
    ],
    tech: ["Python", "FastAPI", "LangGraph", "LangChain", "LLMs", "Vector Databases"],
    architecture: [
      "Ingestion & Indexing: Document parsing, chunking and embedding into vector storage",
      "Retrieval Layer: Context-grounded RAG search feeding relevant sources to the model",
      "Orchestration: Stateful LangGraph and LangChain workflows with tool execution",
      "Service API: FastAPI backend exposing reliable endpoints to web and chat clients",
    ],
  },
];
