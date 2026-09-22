import { NextResponse } from "next/server";

import { getGamesSnapshot } from "@/lib/roblox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Live Roblox stats for the client poller.
 *
 * The heavy lifting (batching, retries, last-known-good merge) lives in
 * `lib/roblox`; this route is just the HTTP surface, and it shares the exact
 * same in-process cache as the server render.
 */
export async function GET() {
  const snapshot = await getGamesSnapshot();

  return NextResponse.json(snapshot, {
    headers: {
      // Let a CDN serve the same snapshot to everyone for a minute, and keep
      // serving it for another 5 while the origin refreshes in the background.
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
