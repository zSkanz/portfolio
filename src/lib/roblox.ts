import "server-only";

import type { GamesSnapshot, RobloxGame } from "./types";
import {
  GAMES,
  GAME_BY_UNIVERSE,
  SKANZ_GROUP_ID,
  type GameConfig,
} from "./games.config";

const GAMES_API = "https://games.roblox.com/v1/games";
const VOTES_API = "https://games.roblox.com/v1/games/votes";
const THUMBS_API = "https://thumbnails.roblox.com/v1/games/icons";

/** How long a snapshot is considered fresh before we go back to Roblox. */
const TTL_MS = 60_000;
/** How long a stale snapshot may still be served while a refresh runs. */
const STALE_MS = 15 * 60_000;
const REQUEST_TIMEOUT_MS = 8_000;
/** Roblox rejects oversized batches; 25 universes per call is comfortably safe. */
const BATCH_SIZE = 25;

export type { RobloxGame, GamesSnapshot } from "./types";

// ---------------------------------------------------------------------------
// Low-level fetch helpers
// ---------------------------------------------------------------------------

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      // A short Data Cache window lets the page stay statically rendered and
      // CDN-cacheable. Bad rows that get cached for those 30s are harmless -
      // the last-known-good merge below is what actually guarantees the
      // numbers a visitor sees.
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "User-Agent": "zskanz.com portfolio (+https://www.zskanz.com)",
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// ---------------------------------------------------------------------------
// Roblox response shapes (only the fields we actually read)
// ---------------------------------------------------------------------------

interface ApiGame {
  id: number;
  name: string;
  playing?: number;
  visits?: number;
  favoritedCount?: number;
  rootPlaceId?: number;
  creator?: { id?: number; name?: string };
}

interface ApiVotes {
  id: number;
  upVotes: number;
  downVotes: number;
}

interface ApiThumb {
  targetId: number;
  state: string;
  imageUrl: string;
}

/** Roblox returns a placeholder row instead of an error for private/throttled universes. */
function isUsable(g: ApiGame | undefined): g is ApiGame {
  return !!g && g.id > 0 && g.name !== "[TITLE UNAVAILABLE]";
}

/**
 * Roblox titles carry live-ops noise: "[fish] Build A Farm", "Fisch [MARIANA]",
 * "Anime Islands [UPD 11] -30% OFF". Strip the decoration so cards stay legible.
 */
function cleanName(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[-–]?\s*\d+%\s*OFF/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length >= 2 ? cleaned : fallback;
}

// ---------------------------------------------------------------------------
// Fetch + merge
// ---------------------------------------------------------------------------

/** No seed numbers means the game had not launched when it was added. */
function isUnreleased(cfg: GameConfig): boolean {
  return cfg.seed.visits === 0;
}

async function fetchUniverse(id: number): Promise<ApiGame | undefined> {
  const res = await getJson<{ data: ApiGame[] }>(`${GAMES_API}?universeIds=${id}`);
  const game = res?.data?.[0];
  return isUsable(game) ? game : undefined;
}

async function fetchUniverses(ids: number[]): Promise<Map<number, ApiGame>> {
  const found = new Map<number, ApiGame>();
  const batches = await Promise.all(
    chunk(ids, BATCH_SIZE).map((batch) =>
      getJson<{ data: ApiGame[] }>(`${GAMES_API}?universeIds=${batch.join(",")}`),
    ),
  );
  for (const batch of batches) {
    for (const g of batch?.data ?? []) if (isUsable(g)) found.set(g.id, g);
  }

  // Roblox drops individual universes under load. Retry the stragglers alone -
  // a single-id request almost always succeeds where a batch entry failed.
  const missing = ids.filter((id) => !found.has(id));
  if (missing.length && missing.length < ids.length) {
    const retries = await Promise.all(missing.map(fetchUniverse));
    for (const g of retries) if (g) found.set(g.id, g);
  }
  return found;
}

async function fetchVotes(ids: number[]): Promise<Map<number, ApiVotes>> {
  const out = new Map<number, ApiVotes>();
  const batches = await Promise.all(
    chunk(ids, BATCH_SIZE).map((batch) =>
      getJson<{ data: ApiVotes[] }>(`${VOTES_API}?universeIds=${batch.join(",")}`),
    ),
  );
  for (const batch of batches) {
    for (const v of batch?.data ?? []) if (v.upVotes + v.downVotes > 0) out.set(v.id, v);
  }
  return out;
}

async function fetchIcons(ids: number[]): Promise<Map<number, string>> {
  const out = new Map<number, string>();
  const batches = await Promise.all(
    chunk(ids, BATCH_SIZE).map((batch) =>
      getJson<{ data: ApiThumb[] }>(
        `${THUMBS_API}?universeIds=${batch.join(",")}&size=256x256&format=Png&isCircular=false`,
      ),
    ),
  );
  for (const batch of batches) {
    for (const t of batch?.data ?? []) {
      if (t.state === "Completed" && t.imageUrl) out.set(t.targetId, t.imageUrl);
    }
  }
  return out;
}

/** Upcoming games lead the grid, then most-played, then biggest. */
function byProminence(a: RobloxGame, b: RobloxGame): number {
  return (
    Number(b.comingSoon) - Number(a.comingSoon) ||
    b.playing - a.playing ||
    b.visits - a.visits
  );
}

/** Per-universe last-known-good values, so a partial outage never shows zeros. */
const lastGood = new Map<number, RobloxGame>();

async function buildSnapshot(): Promise<GamesSnapshot> {
  const ids = GAMES.map((g) => g.universeId);
  const released = GAMES.filter((g) => !isUnreleased(g)).map((g) => g.universeId);
  // Roblox hides a private game when it is asked for alone, but returns its real
  // row inside a batch. Asking alone is what tells us whether it has launched.
  const unreleased = GAMES.filter(isUnreleased).map((g) => g.universeId);

  const [live, launched, votes, icons] = await Promise.all([
    fetchUniverses(released),
    Promise.all(unreleased.map(fetchUniverse)),
    fetchVotes(ids),
    fetchIcons(ids),
  ]);
  for (const g of launched) if (g) live.set(g.id, g);

  const games: RobloxGame[] = GAMES.map((cfg) => {
    const api = live.get(cfg.universeId);
    const prev = lastGood.get(cfg.universeId);
    const vote = votes.get(cfg.universeId);
    const totalVotes = (vote?.upVotes ?? 0) + (vote?.downVotes ?? 0);

    // Visits only ever go up on Roblox, so the highest number we have ever seen
    // is the truest one. This is what stops a throttled call from making the
    // headline counter jump backwards.
    const visits = Math.max(api?.visits ?? 0, prev?.visits ?? 0, cfg.seed.visits);

    const game: RobloxGame = {
      universeId: cfg.universeId,
      placeId: api?.rootPlaceId || cfg.placeId,
      name:
        cfg.displayName ??
        (api ? cleanName(api.name, cfg.seed.name) : (prev?.name ?? cfg.seed.name)),
      rawName: api?.name ?? prev?.rawName ?? cfg.seed.name,
      creator: api?.creator?.name ?? prev?.creator ?? cfg.seed.creator,
      creatorId: api?.creator?.id ?? prev?.creatorId ?? 0,
      role: cfg.role,
      featured: cfg.featured ?? false,
      visits,
      playing: api?.playing ?? prev?.playing ?? cfg.seed.playing,
      favorites: Math.max(api?.favoritedCount ?? 0, prev?.favorites ?? 0, cfg.seed.favorites),
      upVotes: vote?.upVotes ?? prev?.upVotes ?? 0,
      downVotes: vote?.downVotes ?? prev?.downVotes ?? 0,
      rating:
        totalVotes > 0
          ? Math.round(((vote?.upVotes ?? 0) / totalVotes) * 100)
          : (prev?.rating ?? null),
      iconUrl: icons.get(cfg.universeId) ?? prev?.iconUrl ?? cfg.seed.iconUrl,
      url: `https://www.roblox.com/games/${api?.rootPlaceId || cfg.placeId}/`,
      stale: !api,
      // A released game always has seed numbers, so an outage cannot demote it.
      comingSoon: !api && !prev && isUnreleased(cfg),
    };

    if (api) lastGood.set(cfg.universeId, game);
    return game;
  });

  games.sort(byProminence);

  return {
    games,
    totalVisits: games.reduce((sum, g) => sum + g.visits, 0),
    totalActivePlayers: games.reduce((sum, g) => sum + g.playing, 0),
    totalFavorites: games.reduce((sum, g) => sum + g.favorites, 0),
    updatedAt: new Date().toISOString(),
    live: live.size,
    total: GAMES.length,
  };
}

// ---------------------------------------------------------------------------
// Cache: serve instantly, refresh in the background, never block on Roblox
// ---------------------------------------------------------------------------

let cached: { snapshot: GamesSnapshot; at: number } | null = null;
let inFlight: Promise<GamesSnapshot> | null = null;

function refresh(): Promise<GamesSnapshot> {
  // Coalesce concurrent callers onto a single upstream refresh.
  inFlight ??= buildSnapshot()
    .then((snapshot) => {
      cached = { snapshot, at: Date.now() };
      return snapshot;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

function seedSnapshot(): GamesSnapshot {
  const games: RobloxGame[] = GAMES.map((cfg) => ({
    universeId: cfg.universeId,
    placeId: cfg.placeId,
    name: cfg.displayName ?? cfg.seed.name,
    rawName: cfg.seed.name,
    creator: cfg.seed.creator,
    creatorId: cfg.seed.creator === "Skanz Company" ? SKANZ_GROUP_ID : 0,
    role: cfg.role,
    featured: cfg.featured ?? false,
    visits: cfg.seed.visits,
    playing: cfg.seed.playing,
    favorites: cfg.seed.favorites,
    upVotes: 0,
    downVotes: 0,
    rating: null,
    iconUrl: cfg.seed.iconUrl,
    url: `https://www.roblox.com/games/${cfg.placeId}/`,
    stale: true,
    comingSoon: isUnreleased(cfg),
  })).sort(byProminence);

  return {
    games,
    totalVisits: games.reduce((s, g) => s + g.visits, 0),
    totalActivePlayers: games.reduce((s, g) => s + g.playing, 0),
    totalFavorites: games.reduce((s, g) => s + g.favorites, 0),
    updatedAt: new Date(0).toISOString(),
    live: 0,
    total: GAMES.length,
  };
}

/** The snapshot used by every page and API route. Never throws. */
export async function getGamesSnapshot(): Promise<GamesSnapshot> {
  const age = cached ? Date.now() - cached.at : Infinity;

  if (cached && age < TTL_MS) return cached.snapshot;

  if (cached && age < STALE_MS) {
    // Stale-while-revalidate: the visitor gets bytes now, not in 8 seconds.
    void refresh().catch(() => {});
    return cached.snapshot;
  }

  try {
    return await refresh();
  } catch {
    // Absolute floor: the committed seed data. The page always renders.
    return cached?.snapshot ?? seedSnapshot();
  }
}

export { GAME_BY_UNIVERSE, SKANZ_GROUP_ID };
