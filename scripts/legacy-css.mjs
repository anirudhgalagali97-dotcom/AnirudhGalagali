/**
 * Writes out/legacy.css: the site's styles in terms that browsers from before 2022 understand. Those browsers
 * ignore cascade layers and the small/large screen units, which leaves them with an unstyled page.
 * Only they ever load it (see BOOT in app/layout.tsx), so current browsers are not affected.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/** The index just past the bracket that closes the one before `i`. */
function past(s, i, open, close) {
  for (let depth = 1; depth; i++) {
    if (i >= s.length) throw new Error("legacy-css: unbalanced " + open);
    if (s[i] === "\\") i++;
    else if (s[i] === open) depth++;
    else if (s[i] === close) depth--;
  }
  return i;
}

/** Splits at commas that are not inside brackets. */
function list(s) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if ("([".includes(s[i])) depth++;
    else if (")]".includes(s[i])) depth--;
    else if (s[i] === "," && !depth) {
      parts.push(s.slice(from, i));
      from = i + 1;
    }
  }
  return [...parts, s.slice(from)];
}

/** `.a:is(.b, .c)` → `.a.b, .a.c` */
function spellOut(selector) {
  return list(selector).flatMap((one) => {
    const m = /:(?:is|where)\(/.exec(one);
    if (!m) return [one];
    const from = m.index + m[0].length;
    const to = past(one, from, "(", ")");
    return list(one.slice(from, to - 1)).flatMap((inner) => spellOut(one.slice(0, m.index) + inner + one.slice(to)));
  });
}

const OLD = {
  translate: (v) => `translate(${v.split(/\s+(?![^(]*\))/).join(",")})`,
  scale: (v) => `scale(${v.split(/\s+(?![^(]*\))/).join(",")})`,
  rotate: (v) => `rotate(${v})`,
};

function body(selector, css) {
  let extra = "";
  let out = css
    .replace(/(\d*\.?\d+)[sld]vh/g, "$1vh")
    .replace(/(\d*\.?\d+)cqw/g, (_, n) => `${+(n * 0.88).toFixed(3)}vw`)
    // hiding overflow would stop what is sticky inside: the page scrolls on <html>, and the sky is cut by its sheet (below)
    .replace(/(overflow(?:-[xy])?):clip/g, (_, prop) =>
      `${prop}:${selector === "body" || selector === ".air" ? "visible" : "hidden"}`,
    )
    // browsers that know the single properties must not move things twice
    .replace(/(^|;)(translate|scale|rotate):([^;]+)/g, (_, a, p, v) => (v === "none" ? _ : `${a}${p}:none!important;transform:${OLD[p](v)}`));
  const ratio = /(?:^|;)aspect-ratio:([\d.]+)(?:\/([\d.]+))?/.exec(out);
  if (ratio && !/::?(before|after)/.test(selector)) {
    const tall = `${((100 * (ratio[2] ?? 1)) / ratio[1]).toFixed(3)}%`;
    const on = (part) => list(selector).map((s) => `${s}::${part}`).join(",");
    extra = `@supports not (aspect-ratio:1){${on("before")}{content:"";float:left;width:0;padding-top:${tall}}${on("after")}{content:"";display:block;clear:both}}`;
  }
  return `${selector}{${out}}${extra}`;
}

function convert(css) {
  let out = "";
  for (let i = 0; i < css.length; ) {
    const brace = css.indexOf("{", i);
    const semi = css.indexOf(";", i);
    if (semi >= 0 && (brace < 0 || semi < brace) && css[i] === "@") {
      const rule = css.slice(i, semi + 1);
      if (!rule.startsWith("@layer")) out += rule;
      i = semi + 1;
      continue;
    }
    if (brace < 0) break;
    const head = css.slice(i, brace).trim();
    const end = past(css, brace + 1, "{", "}");
    const inner = css.slice(brace + 1, end - 1);
    if (head.startsWith("@layer")) out += convert(inner);
    else if (/^@(media|supports)/.test(head)) out += `${head}{${convert(inner)}}`;
    else if (head.startsWith("@keyframes")) out += `${head}{${convert(inner)}}`;
    else if (head.startsWith("@")) out += `${head}{${inner}}`;
    else out += body(spellOut(head).join(","), inner);
    i = end;
  }
  return out;
}

export function writeLegacyCss(out) {
  const dir = path.join(out, "_next/static/css");
  const css = readdirSync(dir)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(path.join(dir, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\((["']?)\.\.\//g, "url($1/_next/static/"));
  // letters fly in from beyond the screen; without this the page would be as wide as they reach
  const cut = "@supports not (overflow:clip){[data-nav-section],main>section,.sheet,.has-air{contain:paint}}";
  writeFileSync(path.join(out, "legacy.css"), [...css.map(convert), cut].join("\n"));
}
