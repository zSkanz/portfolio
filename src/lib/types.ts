import type { GameRole } from "./games.config";

/** Shared by the server fetcher and every client component - no server-only imports. */
export interface RobloxGame {
  universeId: number;
  placeId: number;
  name: string;
  rawName: string;
  creator: string;
  creatorId: number;
  role: GameRole;
  featured: boolean;
  visits: number;
  playing: number;
  favorites: number;
  upVotes: number;
  downVotes: number;
  /** 0-100, or null when the game has no votes yet. */
  rating: number | null;
  iconUrl: string;
  url: string;
  /** True when this entry fell back to cached/seed values on the last refresh. */
  stale: boolean;
  /** True while the game is private/unreleased, so there are no numbers to show. */
  comingSoon: boolean;
}

export interface GamesSnapshot {
  games: RobloxGame[];
  totalVisits: number;
  totalActivePlayers: number;
  totalFavorites: number;
  updatedAt: string;
  live: number;
  total: number;
}

export type { GameRole };
