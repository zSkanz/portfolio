import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface WaitlistEntry {
  email: string;
  name: string;
  locale: string;
  createdAt: string;
}

export type AddResult = "added" | "duplicate";

/**
 * Two drivers, picked automatically:
 *
 *  - Upstash Redis (REST) when UPSTASH_REDIS_REST_URL + _TOKEN are set. This is
 *    the one to use in production; serverless filesystems are ephemeral.
 *  - A local JSON file otherwise, which keeps `npm run dev` working with zero
 *    setup.
 */
const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = process.env.WAITLIST_KEY ?? "waitlist";

export const usingRedis = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

// ---------------------------------------------------------------------------
// Upstash driver
// ---------------------------------------------------------------------------

async function redis<T>(command: unknown[]): Promise<T> {
  const res = await fetch(UPSTASH_URL!, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const json = (await res.json()) as { result: T };
  return json.result;
}

async function addRedis(entry: WaitlistEntry): Promise<AddResult> {
  // HSETNX is atomic, so two simultaneous signups cannot both be recorded.
  const written = await redis<number>(["HSETNX", KEY, entry.email, JSON.stringify(entry)]);
  return written === 1 ? "added" : "duplicate";
}

async function countRedis(): Promise<number> {
  return redis<number>(["HLEN", KEY]);
}

// ---------------------------------------------------------------------------
// Local file driver
// ---------------------------------------------------------------------------

const FILE = process.env.WAITLIST_FILE ?? path.join(process.cwd(), "data", "waitlist.json");

/** Serializes file writes so concurrent requests cannot clobber each other. */
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

async function readFileEntries(): Promise<WaitlistEntry[]> {
  try {
    const raw = await readFile(/* turbopackIgnore: true */ FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WaitlistEntry[]) : [];
  } catch {
    // Missing or corrupt file - treat as an empty waitlist.
    return [];
  }
}

async function addFile(entry: WaitlistEntry): Promise<AddResult> {
  return serialize(async () => {
    const entries = await readFileEntries();
    if (entries.some((e) => e.email === entry.email)) return "duplicate";
    entries.push(entry);
    await mkdir(/* turbopackIgnore: true */ path.dirname(FILE), { recursive: true });
    await writeFile(/* turbopackIgnore: true */ FILE, JSON.stringify(entries, null, 2), "utf8");
    return "added";
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function addToWaitlist(entry: WaitlistEntry): Promise<AddResult> {
  return usingRedis ? addRedis(entry) : addFile(entry);
}

export async function waitlistCount(): Promise<number> {
  return usingRedis ? countRedis() : (await readFileEntries()).length;
}

/** Deliberately strict: no display names, no plus-addressing games, no spaces. */
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  if (email.length < 6 || email.length > 254) return null;
  return EMAIL_RE.test(email) ? email : null;
}
