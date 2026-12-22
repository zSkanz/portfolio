/**
 * The Roblox experiences shown in the portfolio.
 *
 * `universeId` is what every Roblox API is keyed by; `placeId` is what the
 * public roblox.com/games/<id> URL uses. Both are captured here so a card can
 * always render a working "Play" link even when the API is having a bad day.
 *
 * `seed` is a last-known-good snapshot. It is never shown as-is when live data
 * is available — it only guarantees a cold start (or a Roblox outage) still
 * renders a complete, honest-looking catalog instead of "[TITLE UNAVAILABLE]".
 */

export type GameRole = "creator" | "contributor";

export interface GameConfig {
  universeId: number;
  placeId: number;
  role: GameRole;
  /** Marks the flagship entries used for the footer "Popular Games" list. */
  featured?: boolean;
  /**
   * Editorial override for the card title. Use it when the live Roblox name
   * carries noise that automatic cleanup cannot catch (e.g. "TEST OLD").
   */
  displayName?: string;
  seed: {
    name: string;
    creator: string;
    visits: number;
    playing: number;
    favorites: number;
    iconUrl: string;
  };
}

/** Group that Skanz owns outright — anything published here counts as "creator". */
export const SKANZ_GROUP_ID = 42061367;
export const ROBLOX_PROFILE_URL = "https://www.roblox.com/users/6193518594/profile";

export const GAMES: GameConfig[] = [
  {
    // Not public yet. Zeroed numbers in `seed` are what mark a game as
    // unreleased: it shows as "coming soon" until Roblox returns real data.
    // Once it launches, copy its live numbers here like the other entries.
    universeId: 10787628698,
    placeId: 111316657700769,
    role: "creator",
    seed: {
      name: "New Horizon",
      creator: "",
      visits: 0,
      playing: 0,
      favorites: 0,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-e163ed12b80151586183e96693bc2a16/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 7709344486,
    placeId: 109983668079237,
    role: "creator",
    featured: true,
    seed: {
      name: "Steal a Brainrot",
      creator: "BRAZILIAN SPYDER",
      visits: 73_586_846_374,
      playing: 58_054,
      favorites: 29_398_477,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-3667d0771df111ea4c7f81a2d221713d/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 5750914919,
    placeId: 16732694052,
    role: "contributor",
    featured: true,
    seed: {
      name: "Fisch",
      creator: "Fisching",
      visits: 4_930_427_969,
      playing: 75_679,
      favorites: 3_638_814,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-c5e989cdfb03d8984c886701fd2f162b/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 3990106548,
    placeId: 11158043705,
    role: "contributor",
    featured: true,
    seed: {
      name: "Baddies 💅",
      creator: "Meow Meow Games!",
      visits: 1_859_416_131,
      playing: 3_717,
      favorites: 6_392_981,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-0380159172afdaed85def55ebe85abf6/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 8779464785,
    placeId: 75992362647444,
    role: "contributor",
    featured: true,
    seed: {
      name: "Tap Simulator",
      creator: "Cursor Makers",
      visits: 155_660_882,
      playing: 58,
      favorites: 114_270,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-d6ac35a94ecf1d48899eb48375713b58/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 10774649708,
    placeId: 86473586185495,
    role: "contributor",
    seed: {
      name: "Chop a Tree and Grow an Egg",
      creator: "CloudyHouse Studio",
      visits: 79_489_654,
      playing: 153_277,
      favorites: 677_511,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-a40fcafb6978d6036642bff1f7910e78/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 4658766475,
    placeId: 13379838093,
    role: "contributor",
    seed: {
      name: "Anime Sword Simulator",
      creator: "Anime x ZeRo",
      visits: 9_413_333,
      playing: 0,
      favorites: 31_540,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-d334f90174a35efa71941ef5f28f03f0/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 4965073320,
    placeId: 14364445098,
    role: "contributor",
    seed: {
      name: "Anime Force Simulator",
      creator: "Anime Force TEAM",
      visits: 2_766_912,
      playing: 0,
      favorites: 11_717,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-339d3a602ed925be14f112fd46fc7060/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 5751238941,
    placeId: 16733754732,
    role: "creator",
    seed: {
      name: "Anime Islands",
      creator: "ZoneBox Interactive",
      visits: 2_291_114,
      playing: 0,
      favorites: 59_771,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-fdb86fe9b148917ebe12e5ec4e5fdfa1/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 5934939262,
    placeId: 17344826266,
    role: "creator",
    seed: {
      name: "Anime Odyssey Simulator",
      creator: "Anime X Simulator",
      visits: 1_292_315,
      playing: 0,
      favorites: 114_387,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-5e22b530d09bc61141e277012d29fea8/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 10183454180,
    placeId: 119526610768617,
    role: "creator",
    featured: true,
    seed: {
      name: "Build A Farm",
      creator: "Skanz Company",
      visits: 260_097,
      playing: 10,
      favorites: 6_323,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-0f2c7096a4ffa2adf7c4a3f2a3691abd/256/256/Image/Png/noFilter",
    },
  },
  {
    universeId: 6106603883,
    placeId: 17823719213,
    role: "creator",
    displayName: "Anime League",
    seed: {
      name: "Anime League",
      creator: "AnimaWorks League",
      visits: 318_526,
      playing: 0,
      favorites: 16_483,
      iconUrl:
        "https://tr.rbxcdn.com/180DAY-a54f57af3f8a0f29dbeeebe4d7de5f35/256/256/Image/Png/noFilter",
    },
  },
];

export const GAME_BY_UNIVERSE = new Map(GAMES.map((g) => [g.universeId, g]));
