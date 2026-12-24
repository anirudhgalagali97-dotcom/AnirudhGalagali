/**
 * npm run build:cloudflare
 * Builds the site as plain files in out/ and packs them as cloudflare-site.zip, ready to upload in the
 * Cloudflare dashboard (Workers & Pages > anirudh-galagali > Create deployment).
 * The contact form opens the visitor's mail app there: /api/contact needs a server.
 */
import { execFileSync, execSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { writeLegacyCss } from "./legacy-css.mjs";

const ZIP = "cloudflare-site.zip";
const env = {
  ...process.env,
  STATIC_SITE: "1",
  RESEND_API_KEY: "",
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "https://anirudh-galagali.pages.dev",
};

rmSync("out", { recursive: true, force: true });
rmSync(ZIP, { force: true });
execSync("npx next build", { stdio: "inherit", env });
writeLegacyCss("out");
// Windows' own tar writes zips; the one in Git Bash can't
const tar = process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar";
execFileSync(tar, ["-a", "-c", "-f", path.resolve(ZIP), "-C", "out", ...readdirSync("out")], { stdio: "inherit" });
console.log(`\nReady for ${env.NEXT_PUBLIC_SITE_URL}: ${ZIP}`);
