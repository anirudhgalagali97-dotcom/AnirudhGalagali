import { EMAIL, PROJECT_TYPES, TIMELINES } from "@/lib/site";

/**
 * Delivers the contact form by email through Resend (https://resend.com).
 * Needs RESEND_API_KEY; without it the form uses the visitor's mail app instead.
 */
const MAX_BODY = 20_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>(); // best effort: per server instance

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ");
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail("not_configured", 503);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail("too_large", 413);
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error();
  } catch {
    return fail("invalid", 400);
  }

  // honeypot: people never see this field, bots fill it in
  if (text(data.company, 100)) return Response.json({ ok: true });

  const name = oneLine(text(data.name, 120));
  const email = oneLine(text(data.email, 200));
  const message = text(data.message, 8000);
  if (!name || !/^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(email) || message.length < 4) return fail("invalid", 400);
  const types = Array.isArray(data.types) ? PROJECT_TYPES.filter((t) => (data.types as unknown[]).includes(t)) : [];
  const timeline = TIMELINES.find((t) => t === data.timeline);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail("rate_limited", 429);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || EMAIL],
        reply_to: email,
        subject: `New project: ${types.length ? types.join(", ") : "Hello"} — ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          types.length ? `Interested in: ${types.join(", ")}` : null,
          timeline ? `Timeline: ${timeline}` : null,
          "",
          message,
        ]
          .filter((l) => l !== null)
          .join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend refused the message:", res.status);
      return fail("send_failed", 502);
    }
  } catch (err) {
    console.error("[contact] could not reach Resend:", err instanceof Error ? err.name : "unknown error");
    return fail("send_failed", 502);
  }
  return Response.json({ ok: true });
}
