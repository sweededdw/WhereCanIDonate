// POST { text } -> { q, unmatched, meant }: the AI reading of a search the keyword
// matcher could not follow. The results page calls this; see src/lib/understand.ts.

import Anthropic from "@anthropic-ai/sdk";
import { understand } from "@/lib/understand";

const MAX_CHARS = 300;
// Each visitor gets a few readings a minute. This lives in one server
// instance's memory, so it slows abuse down; the spend limit in the Claude
// Console is the hard stop.
const PER_MINUTE = 6;
const hits = new Map<string, number[]>();

function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_MINUTE) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text || text.length > MAX_CHARS) {
    return Response.json({ error: `Send 1 to ${MAX_CHARS} characters.` }, { status: 400 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowed(ip)) return Response.json({ error: "Too many searches. Try again in a minute." }, { status: 429 });

  try {
    const reading = await understand(text);
    return reading ? Response.json(reading) : Response.json({ error: "Could not read that." }, { status: 422 });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Busy. Try again in a minute." }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`understand: Claude API error ${error.status}: ${error.message}`);
    } else {
      console.error("understand:", error);
    }
    return Response.json({ error: "The AI reading is unavailable." }, { status: 503 });
  }
}
