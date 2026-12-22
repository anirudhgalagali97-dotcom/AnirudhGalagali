# v4 → v5 "Sky Glass" upgrade plan

Untouched copy of the current build: `../anirudh-portfolio-v4-original/`.

**Rule for this upgrade:** keep the design and raise its quality. The sky, the cloud shader, the blue palette, the glass pills, the copy and the holographic business card all stay. The card is unchanged inside; only its stage, entrance and scroll behaviour change.

---

## 1. What the current build is

| Area | Today | Problem |
|---|---|---|
| Stack | Next 15, React 19, Tailwind 4, GSAP, Motion, three.js | Good base. No smooth scroll and no route transitions |
| Type | `font-family: Inter, Arial` with Inter **never loaded** | Every page renders in Arial or Helvetica, which is the biggest "basic" tell |
| Sky | `CloudShader` mounted inside each page's `SiteShell` | Every route change destroys and recreates the WebGL context, so the sky flashes and restarts |
| Home | One screen: badge, 49px headline, subtitle, card, hint | No navigation, no story, nothing below the fold. The entrance takes ~5 s and the hint appears at 4.9 s |
| Headline | Per-character fake 3D: text-shadow stacks, random-rotation hover per letter | Looks gimmicky and muddy, and is small for a hero |
| Nav | A logo only; Contact has its own header | No way to move around except the card's "Explore my work" button |
| Work | Stage view (story + 3D slate) and a grid view, bottom dock, modal | Solid structure. Switching projects is a basic fade/scale, there's no swipe on phones, and the modal doesn't lock scroll smoothly |
| Contact | Orange and pink blobs on grey, black button | A different site visually. The form only `console.log`s (nothing is sent) |
| Unused | `warp-carousel` (53 KB), `card-deck-carousel`, `contact-demo`, `/demo` route | Dead weight |

## 2. Direction: "Sky Glass"

One continuous sky behind every page, with frosted-glass surfaces floating in it, ink-navy type and one blue accent. It should feel like it was made by an Apple or Linear design team, not assembled from a template:
- **Type:** Inter variable (self-hosted) for everything, with tight display tracking. Geist Mono for small meta labels. Hero type gets much bigger (up to ~92px) and is set in two weights.
- **Motion language:** everything *rises out of the sky*. Text reveals through a mask (lines slide up, blur to sharp). Surfaces lift with a soft spring. Nothing pops or bounces cheaply. One easing family (expo-out for reveals, spring physics for interaction).
- **Light:** a soft sun-glow follows the cursor across the sky, and the glass surfaces catch it (spotlight borders).
- **Depth:** the hero card floats in real 3D. As you scroll, the sky deepens slightly and content layers move at different speeds.

## 3. Foundation (all pages)

1. **Root layout owns the sky.** `CloudShader` moves to `app/layout.tsx`, so it is mounted once and keeps drifting across navigation.
2. **Fonts:** `next/font/local` with Inter variable and Geist Mono, preloaded, with CSS variables.
3. **Lenis smooth scroll** synced to GSAP ScrollTrigger in a `SmoothScroll` provider. It stops while a modal is open.
4. **Floating glass nav** (Home / Work / Contact plus a "Let's talk" button). The active pill slides between links (Motion `layoutId`). The nav hides on scroll down and returns on scroll up.
5. **Route transitions:** a soft cloud-white veil sweeps across on navigation, and the incoming page's content rises in (`app/template.tsx` plus a transition overlay). The sky never reloads.
6. **First-visit intro** (once per session, ~1.4 s): "anirudh." draws in, a hairline progress bar fills, then the veil lifts into the hero.
7. **Cursor light:** a soft radial glow on the sky follows the pointer (desktop only).
8. **Magnetic buttons** (desktop only).
9. **Footer:** a large closing line, socials, a live IST clock and back-to-top.
10. **Reduced motion:** no smooth scroll, no veils; content is shown at rest.

## 4. Home: from one screen to a short story

| # | Section | Upgrade |
|---|---|---|
| 1 | **Hero** (kept) | Same badge, headline, subtitle and card. The headline is re-set big and reveals line by line from a mask (blur → sharp, with a gentle 3D tilt toward the cursor, no per-letter gimmicks). The card rises from the clouds with the existing 4-side tilt showcase. The whole entrance completes in ~2.2 s, not 5. On scroll the headline drifts up faster than the card, and the card tips back into the sky (depth, not a fade) |
| 2 | **Statement** | One large sentence that lights up word by word as you scroll: what you do and for whom |
| 3 | **Selected work** | The 4 real projects as glass "slate" cards (same chrome as the Work page) in a pinned horizontal rail on desktop and a swipe rail on phones. Each card tilts with a glare and opens `/work` at that project |
| 4 | **Capabilities** | 4 glass cards (AI systems, Modern web & apps, Automation, Software QA), from the card's own chips. A cursor spotlight lights the border and the icon animates on hover |
| 5 | **Process** | Discover → Design → Engineer → Refine, on a line that draws itself as you scroll, with each step lifting in turn |
| 6 | **Call to action** | "Have an idea? Let's bring it to life." in a large glass panel with the magnetic button → Contact |

## 5. Work page (same layout, much smoother)
- A **shared-element feel** between projects: the slate image slides with depth, and the text reveals through masks per line. The index number rolls like an odometer and the accent colour glides to the new project.
- Slate: layered parallax (glow, artwork and chrome move at different depths), spring tilt, glare.
- Swipe and drag on touch, plus arrow keys. Progress segments in the dock fill while autoplay runs.
- Grid view: cards rise in a stagger and get spotlight borders.
- Modal: spring scale from the slate, backdrop blur; Lenis stops while it's open; Esc closes it.
- `/work?p=<id>` opens a specific project (linked from Home).

## 6. Contact page (brought into the sky)
- Same layout (big statement on the left, form card on the right), now on the shared sky with the glass card. "amazing" becomes a blue shimmer to match the site.
- Floating labels; project-type chips that pop softly when picked.
- **Send actually works:** it opens the visitor's mail app with name, email, interests and message filled in (no backend, as the README intends). A success state shows the card-style confirmation.

## 7. Clean-up and quality
- Remove the unused demo route and components from the build (the original copy keeps them).
- Metadata: title template, description, Open Graph, theme colour.
- Lighthouse-minded: fonts preloaded, no layout shift on reveals, GPU transforms only, WebGL paused when the tab is hidden.
- Test at 390 px, 768 px and 1440 px, and with reduced motion.

## 8. Content to confirm (not changed in this pass)
- The Work page metrics (e.g. "100K+ audience reach", "92% completion rate") are your existing copy; worth checking they're all accurate before publishing.
- The social URLs (Instagram, X) are still generic.
