import Image from "next/image";
import { templateShot } from "@/lib/templates";
import "./template-stack.css";

/** Back to front; the last one lies on top. */
const PICKS = ["paper-plane", "bold-agency", "farm-goods", "stadium-tickets", "floral-events"];

/** A small pile of designs that fans out when its row is hovered. */
export function TemplateStack() {
  return (
    <div className="pile">
      {PICKS.map((slug, i) => (
        <div key={slug} className="pile__card" style={{ "--i": i - 2 } as React.CSSProperties}>
          <Image src={templateShot(slug)} alt="" width={1440} height={900} sizes="260px" />
        </div>
      ))}
    </div>
  );
}
