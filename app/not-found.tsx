import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionLabel, SiteShell } from "@/components/site-layout";
import { ScrollText } from "@/components/ui/text-scroll-animation";

export default function NotFound() {
  return (
    <SiteShell>
      <div data-air="wind" className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-28 pt-32 sm:px-10 sm:pb-40 sm:pt-40">
        <SectionLabel n="404">Not found</SectionLabel>
        <h1 className="display mt-8 max-w-[9em] text-[clamp(3rem,9vw,8.5rem)]"><ScrollText text="This page could not be found." onLoad />
        </h1>
        <div className="mt-14">
          <Link href="/" className="btn-night">
            Home <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
