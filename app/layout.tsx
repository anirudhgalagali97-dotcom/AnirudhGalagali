import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Experience } from "@/components/experience/experience";

const inter = localFont({
  src: "./fonts/inter-latin-wght.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/geist-mono-latin-wght.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Anirudh Galagali | Full-Stack, AI & Automation Engineer",
    template: "%s | Anirudh Galagali",
  },
  description:
    "Full-Stack Developer and AI & Automation Engineer in Bengaluru. Building practical websites, apps, AI chatbots, RAG systems and business automations that solve real business problems.",
  openGraph: {
    title: "Anirudh Galagali | Full-Stack, AI & Automation Engineer",
    description:
      "Websites, custom apps, AI chatbots, RAG systems and n8n/WhatsApp business automation.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#8cbfe8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before paint: marks JS as available (so reveal-targets start hidden instead of
// flashing) and honours reduced motion by skipping the intro.
const BOOT = `(function(){var d=document.documentElement;d.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduced','intro-seen','intro-done');})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <Experience>{children}</Experience>
      </body>
    </html>
  );
}
