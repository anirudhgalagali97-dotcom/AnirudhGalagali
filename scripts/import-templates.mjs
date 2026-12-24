/**
 * Brings the brand-free templates into the site: `node scripts/import-templates.mjs [folder]`.
 *  - public/templates/       <slug>.webp (home screen) and <slug>.mp4 (its loading screen), 1440x900
 *  - lib/templates.data.json the words, from the folder's _tools/catalogue.mjs
 * Needs ffmpeg.
 */
import { execFile } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const from = path.resolve(process.argv[2] ?? path.join(os.homedir(), "Desktop/websites templates/brandless-templates"));
const { templates } = await import(pathToFileURL(path.join(from, "_tools/catalogue.mjs")).href);

rmSync("public/templates", { recursive: true, force: true });
mkdirSync("public/templates", { recursive: true });

const queue = [...templates];
async function worker() {
  for (let t = queue.shift(); t; t = queue.shift()) {
    const media = path.join(from, "media", t.slug);
    await sharp(`${media}-home.webp`).webp({ quality: 82 }).toFile(`public/templates/${t.slug}.webp`);
    await run("ffmpeg", [
      "-v", "error", "-y", "-i", `${media}.mp4`, "-an", "-c:v", "libx264", "-crf", "26",
      "-preset", "medium", "-pix_fmt", "yuv420p", "-threads", "3", "-movflags", "+faststart", `public/templates/${t.slug}.mp4`,
    ]);
  }
}
await Promise.all([worker(), worker(), worker()]);

const data = templates.map(({ slug, title, line, loader, bestFor, stack, tint }) => ({ slug, title, line, loader, bestFor, stack, tint }));
writeFileSync("lib/templates.data.json", `[\n${data.map((t) => `  ${JSON.stringify(t)}`).join(",\n")}\n]\n`);
console.log(`${templates.length} templates`);
