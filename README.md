# Anirudh Galagali — Portfolio v4 ("Sky Glass" upgrade)

The original v4 is kept untouched in `../anirudh-portfolio-v4-original/`. What changed and why: `UPGRADE_PLAN.md`.

## Upgrade summary
- **One persistent sky:** `CloudShader` lives in the root layout (`components/experience/experience.tsx`) and keeps drifting across pages.
- **Smooth scroll:** Lenis synced to GSAP ScrollTrigger. **Route transitions:** a cloud-white veil on every internal link.
- **First-visit intro** (once per session), floating glass nav with a sliding active pill, cursor sun-glow, magnetic buttons, spotlight-border glass cards.
- **Fonts:** Inter variable + Geist Mono, self-hosted via `next/font/local` (`app/fonts`).
- **Home** is now a short story: hero (same card) → statement → selected work (pinned horizontal rail) → capabilities → process → closing call to action.
- **Work:** direction-aware 3D slate transitions, swipe/drag, `/work?p=<id>` deep links, scroll-locked modal.
- **Contact:** on the shared sky, floating-label form, project-type chips; Send opens the visitor's mail app with everything filled in.
- Project data moved to `lib/projects.ts`.


Next.js App Router + React 19 + TypeScript + Tailwind CSS 4, structured for shadcn (`components/ui`, `lib/utils.ts`, `components.json`).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000, with `/work` and `/contact` pages.

## Included features

- **Home**: Original tilt-and-flip holographic card, stronger blue ring, functional `/work` overlay over the card's *Explore my work* footer CTA, standalone work/contact links.
- **Shared background**: The supplied Aceternity `CloudShader` from the attached code, used as supplied with its original defaults on all three pages. Requires browser WebGL.
- **Work**: Supplied interactive `CardDeckCarousel` with four original project-cover SVG illustrations and a synchronized case-study panel. Use drag or arrow keys to advance. Autoplay intentionally disabled so visitors can read the case studies.
- **Contact**: Light blue globe-style CSS/SVG decorative centerpiece, inquiry form that prepares a message in the visitor's mail app, and supplied-style `LogoMarquee` footer. Technology logos are credited as tools/platforms, not clients.

## Before publishing

1. Set your actual contact email in `.env.local`:
   ```env
   NEXT_PUBLIC_CONTACT_EMAIL=your-real-address@example.com
   ```
   Without it, the email composer opens with the recipient blank; visitors must enter it themselves. This deliberately avoids inventing contact details. The form is *not* a backend contact service.
2. Update the LinkedIn/GitHub/Instagram links in `components/site-layout.tsx` with your real URLs. Current URLs are generic placeholders.
3. Project visuals are original **illustrative SVG mockups**, not screenshots of deployed products. Personal concepts/prototypes are explicitly distinguished from professional contributions.
4. The footer marquee loads logo SVGs from the URLs provided in your reference; connectivity/content blockers may affect their display.

## Structure

- `components/ui/cloud-shader.tsx`: user-supplied shader code, preserved
- `components/ui/card-deck-carousel.tsx`: user-supplied deck component, preserved
- `components/ui/logo-marquee.tsx`: integrated marquee with Motion/react-use-measure
- `components/ui/holographic-business-card.tsx`: existing hero card, with border and work-link overlay
- `components/site-layout.tsx`: header, shared background, socials/footer
- `components/hero-section.tsx`: homepage
- `components/work-page.tsx`: work carousel and case studies
- `components/contact-page.tsx`: globe and contact experience
- `public/projects/*.svg`: editable project cover illustrations

No extra providers are required. Existing shadcn-compatible folder structure and aliases remain in place.
