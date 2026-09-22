import { NextResponse, type NextRequest } from "next/server";

import { addToWaitlist, normalizeEmail } from "@/lib/waitlist-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Small in-process limiter: enough to stop a bored visitor hammering the form. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  // Opportunistic sweep so the map cannot grow without bound.
  if (hits.size > 5_000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const { email, name, locale, website } = (body ?? {}) as Record<string, unknown>;

  // Honeypot: real people never fill a field that is hidden from them.
  if (typeof website === "string" && website.trim() !== "") {
    return NextResponse.json({ ok: true, status: "added" });
  }

  if (typeof email !== "string") {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }

  const normalized = normalizeEmail(email);
  if (!normalized) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }

  try {
    const status = await addToWaitlist({
      email: normalized,
      name: typeof name === "string" ? name.trim().slice(0, 80) : "",
      locale: typeof locale === "string" ? locale.slice(0, 10) : "",
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
}
