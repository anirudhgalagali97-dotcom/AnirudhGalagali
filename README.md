# Anirudh Galagali: portfolio

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis and Three.js. Every page is prerendered; the only server code is the contact endpoint.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Settings

Copy `.env.example` to `.env.local`, and add the same values at your host **before building**.

| Variable | What it does |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Final domain, used by share previews, `sitemap.xml` and `robots.txt` |
| `RESEND_API_KEY` | Sends the contact form straight to your inbox through [Resend](https://resend.com). Without it, the form opens the visitor's mail app |
| `CONTACT_FROM`, `CONTACT_TO` | Optional sender (on a domain verified in Resend) and inbox |

## Put it on Cloudflare

```bash
npm run build:cloudflare   # writes cloudflare-site.zip
```

Upload the zip in the Cloudflare dashboard, on the aarnalabs account: Workers & Pages > `anirudh-galagali` > Create deployment. This build is plain files (`STATIC_SITE` in `next.config.mjs`), so the contact form opens the visitor's mail app; the endpoint in `app/api/contact/route.server.ts` only runs on a Next.js host such as Vercel. For another address, set `NEXT_PUBLIC_SITE_URL` first.

The same command writes `out/legacy.css` (`scripts/legacy-css.mjs`), a copy of the styles that only browsers from before 2022 load.

The template gallery (`/templates`, reached from Work > Website Development) comes from the `brandless-templates` folder. After changing a template there, run `node scripts/import-templates.mjs`; it replaces `public/templates` and `lib/templates.data.json`.

## Where things live

| Path | What |
|---|---|
| `lib/projects.ts` | All project content. `DISCIPLINES` at the end says which projects belong to which kind of work and its tech stack; `PROJECT_SLOTS` is how many rows each page shows, blanks included (set it to `0` before launch to hide the blanks) |
| `CARD_COPY` in `components/hero/card-textures.ts` | The words on both sides of the card |
| `lib/site.ts` | Email address, site URL, contact form options |
| `components/site-layout.tsx` | Footer and social links |
| `components/hero/` | Home hero. `hero.tsx` runs it; `opening.tsx` is the scene behind (a cut-out in sheets of paper, seen from inside); `card-stage.ts` is the 3D card, `card-faces.ts` its two faces and `card-textures.ts` its words, type and buttons; `headline.tsx` and `scroll-cue.tsx` are the type ("idea" and "life" are vector paths in `headline-glyphs.ts`) |
| `public/anirudh-hero.webp` | The portrait on the Home card. The cutout is `art/anirudh-hero.png` and the photo before cutting `art/anirudh-hero-original.png`, which are not published |
| `public/anirudh-about.webp` | The portrait in the About card (`career.tsx`). The cutout is `art/anirudh-about.png` and the photo before cutting `art/anirudh-about-original.png`, which are not published |
| `public/anirudh-portrait.webp` | The earlier portrait, not used now. The full-quality original is `art/anirudh-portrait.png`, which is not published |
| `app/opengraph-image.jpg` | The picture shown when the site is shared, taken from the hero |
| `components/home/about.tsx` | The rest of Home, ending in the work as five sheets of paper (`work-layers.tsx`). Its career window is `career.tsx`, with the words in `lib/career.ts`; the gears are `tiny-machine.tsx` |
| `components/work/`, `components/contact-page.tsx` | Work list, one page per kind of work (`discipline-page.tsx`) whose projects open in place (`project-details.tsx`), Contact |
| `components/work/workflow-live.tsx`, `lib/cattleco-flow.ts` | CattleCo live workflow: nodes, wires and the sample order |
| `components/work/reading-run.tsx`, `lib/starscope-run.ts` | StarScope: a recorded model run with word probabilities and the README lines it attended to |
| `components/project-visual.tsx`, `components/project-shots.tsx` | Project covers and the real-screens gallery (images in `public/work/`) |
| `components/experience/` | Smooth scroll, intro, nav, cursor, and the page transition (`dive.ts`, with its night sky in `dive-sky.ts`: the dot becomes the full stop you fly through) |
| `components/experience/lifecycle.ts` | Signals that start entrances only once the page is visible |
| `components/motion/atmosphere.tsx` | The living backgrounds: paper with weather-map lines, and the footer's night. `MOODS` holds the colours |
| `components/motion/use-touch-light.ts` | Light (`.glow`) and lean (`.tilt`) that follow the cursor |
| `components/motion/use-reveals.ts` | `data-*` scroll reveals (their hidden start states are in `globals.css`) |
| `components/ui/text-scroll-animation.tsx` | Letters and icons that assemble on scroll: `ScrollText` (headings) and `ScrollItems` (lists) |
| `lib/toolbox.ts` | The line of tools in the Toolbox; the logos are symbols in `public/tools/toolbox.svg` |
| `app/globals.css` | Colours, type and shared styles |

## Behaviour worth knowing

- The intro plays once per browser session, only when Home is the first page.
- With reduced motion on, there is no intro, page transition or smooth scroll, and all content shows at rest.
- The hero's reveal is one GSAP timeline, `cardIn()` in `components/hero/hero.tsx`; `FALL` and `IMPACT` set when the card drops and when the headline bursts out.
- The nav is a location capsule, not a menu: on Home it names the `data-nav-section` in view, elsewhere the page. Work and Contact are reached from the card's two buttons, which `paintButton()` in `card-textures.ts` draws live.
- The cursor (`components/experience/cursor.tsx`) is the wordmark's blue dot. `data-cursor-label="…"` opens the dot into a pill with that word inside; `data-cursor="quiet"` keeps it out of the way of elements with their own hover. Quick movement draws a thin contrail (`TRAIL`). Only in the Toolbox (`data-cursor-tools`) does it shake loose the AI tool logos in `public/tools/` instead (from Lobe Icons, MIT; list in `TOOLS`). Touch and reduced motion use the normal pointer.
- The page goes from the hero's scene to morning paper, the scene again behind the Toolbox, dusk, then night. `data-air="morning|calm|wind|dusk"` on a block sets the background's mood while it holds the screen. The paper and night backgrounds share one WebGL context and the hero's scene has its own; all draw only while visible and fall back to CSS gradients.
- Until the card lands the hero is plain white paper. The landing, which the card reports through `dent.ts`, springs the sheets open and lets the colour run out from under it (`rise()` in `opening.tsx`). The sheets' colours and widths are in its shader, under "the sheets" and in `level()`.
- A machine that can't draw the scene in time gets fewer pixels, in up to two steps (`sharp` in `opening.tsx`); the slowest also draw it only every third frame once it is open.
- Without WebGL, the hero shows pictures of the card, `public/card/front.webp` and `back.webp`. Retake them, and the share image, if the card's design or words change.
