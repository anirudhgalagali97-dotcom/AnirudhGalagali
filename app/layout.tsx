import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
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
  metadataBase: new URL(SITE_URL),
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
    siteName: "Anirudh Galagali",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b1740",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before paint: marks JS as available (so reveal-targets start hidden instead of
// flashing) and skips the intro for reduced motion, repeat visits and pages other than home.
// The intro's letters are plain CSS, so they begin here without waiting for the app.
// Browsers from before 2022 get the styles in older terms (scripts/legacy-css.mjs).
// If the app never starts (blocked or failed scripts), the content is shown as plain HTML.
const BOOT = `(function(){var d=document.documentElement,c=d.classList,s=0;c.add('js');
if(!(window.CSSLayerBlockRule&&CSS.supports('height','1svh')))document.write('<link rel="stylesheet" href="/legacy.css">');
var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(r)c.add('reduced');
try{s=sessionStorage.getItem('ag-intro')==='1'}catch(e){}
if(r||s||location.pathname!=='/')c.add('intro-seen','intro-done');
else{var go=function(){if(!window.__agGo){window.__agGo=performance.now();c.add('intro-go')}};
addEventListener('DOMContentLoaded',function(){setTimeout(go,1200);
try{document.fonts.load('700 40px '+getComputedStyle(d).getPropertyValue('--font-inter')).then(go,go)}catch(e){go()}})}
setTimeout(function(){if(!window.__agReady){c.remove('js');c.add('intro-seen','intro-done')}},8000);})();`;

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
