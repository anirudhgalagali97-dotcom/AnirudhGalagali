import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Set by scripts/cloudflare.mjs: plain files for Cloudflare Pages, which has no Next.js server. */
const asFiles = process.env.STATIC_SITE === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  // `*.server.ts` routes need a server, so the static build doesn't see them
  pageExtensions: asFiles ? ["tsx", "ts"] : ["server.ts", "tsx", "ts"],
  ...(asFiles && { output: "export", images: { unoptimized: true } }),
};

export default nextConfig;
