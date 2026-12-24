import Image from "next/image";
import type { Shot, ShotGroup } from "@/lib/projects";

/** A real app capture inside a plain phone body. */
function Phone({ src, className = "", sizes }: { src: string; className?: string; sizes: string }) {
  return (
    <div className={`shot-phone ${className}`}>
      <Image src={src} alt="" width={720} height={1538} sizes={sizes} />
    </div>
  );
}

/* ---------------------------------------------------------------- covers
   Built only from real captures. Sizes are in container units, so one layout
   serves the small cursor preview and the full-width case study header. */

export function FridzoCover({ large }: { large: boolean }) {
  const sizes = large ? "(max-width: 640px) 30vw, 24vw" : "150px";
  return (
    <div className="shot-cover shot-cover--fridzo">
      <Phone src="/work/fridzo-guide.webp" className="is-left" sizes={sizes} />
      <Phone src="/work/fridzo-kitchen.webp" className="is-right" sizes={sizes} />
      <Phone src="/work/fridzo-home.webp" className="is-front" sizes={sizes} />
    </div>
  );
}

export function SoftwareCover({ large }: { large: boolean }) {
  return (
    <div className="shot-cover shot-cover--qc">
      <div className="shot-window">
        <Image src="/work/qc-live.webp" alt="" width={1900} height={1008} sizes={large ? "92vw" : "560px"} />
      </div>
    </div>
  );
}

/** One website, on a laptop screen and a phone. */
export function SiteCover({ site, large }: { site: "ntb" | "fzsite"; large: boolean }) {
  return (
    <div className={`shot-cover shot-cover--site is-${site}`}>
      <div className="shot-window">
        <Image src={`/work/${site}-hero.webp`} alt="" width={1800} height={1125} sizes={large ? "80vw" : "420px"} />
      </div>
      <Phone src={`/work/${site}-mobile.webp`} sizes={large ? "(max-width: 640px) 30vw, 20vw" : "120px"} />
    </div>
  );
}

/** Both websites together: the picture for website work in the lists. */
export function WebsitesCover({ large }: { large: boolean }) {
  const sizes = large ? "70vw" : "370px";
  return (
    <div className="shot-cover shot-cover--web">
      <div className="shot-window is-back">
        <Image src="/work/ntb-hero.webp" alt="" width={1800} height={1125} sizes={sizes} />
      </div>
      <div className="shot-window is-front">
        <Image src="/work/fzsite-hero.webp" alt="" width={1800} height={1125} sizes={sizes} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- gallery */

function Screen({ shot, wide }: { shot: Shot; wide: boolean }) {
  return (
    <figure className={wide ? "sm:col-span-2" : ""} data-fade>
      <div className="shot-screen">
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes={wide ? "(max-width: 1440px) 94vw, 1360px" : "(max-width: 640px) 94vw, 670px"}
        />
      </div>
      <figcaption className="mt-3 text-[14px] text-[var(--muted)]">{shot.caption}</figcaption>
    </figure>
  );
}

export function ProjectGallery({ groups }: { groups: ShotGroup[] }) {
  return (
    <div className="grid grid-cols-1 gap-20 sm:gap-28">
      {groups.map((g) => (
        <div key={g.title} className="min-w-0">
          <div className="flex flex-col gap-1 border-t border-[var(--night)] pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8" data-fade>
            <h3 className="text-[clamp(1.35rem,2.2vw,1.9rem)] font-semibold tracking-[-0.03em]">{g.title}</h3>
            <p className="text-[14px] text-[var(--muted)]">{g.note}</p>
          </div>

          {g.kind === "phone" ? (
            <ul className="shot-phones mt-8" tabIndex={0} aria-label={`${g.title} screens`}>
              {g.shots.map((s) => (
                <li key={s.src}>
                  <div className="shot-phone">
                    <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(max-width: 640px) 62vw, 260px" />
                  </div>
                  <p className="mt-4 text-[14px] leading-snug text-[var(--muted)]">{s.caption}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">
              {g.shots.map((s, i) => (
                <Screen key={s.src} shot={s} wide={i === 0} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
