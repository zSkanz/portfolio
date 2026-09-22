"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { GamesSnapshot } from "@/lib/types";

const POLL_MS = 60_000;

interface LiveValue {
  snapshot: GamesSnapshot;
  refreshing: boolean;
  /** Milliseconds since the snapshot was produced, or null before hydration. */
  age: number | null;
  refresh: () => void;
}

const LiveContext = createContext<LiveValue | null>(null);

/**
 * Keeps the page's Roblox numbers current without a full reload.
 *
 * The server already rendered a complete snapshot, so this is pure enhancement:
 * if polling fails, the page keeps showing the last good numbers instead of
 * degrading to a spinner.
 */
export function LiveProvider({
  initial,
  children,
}: {
  initial: GamesSnapshot;
  children: React.ReactNode;
}) {
  const [snapshot, setSnapshot] = useState(initial);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current || typeof document === "undefined") return;
    if (document.visibilityState === "hidden") return;

    inFlight.current = true;
    setRefreshing(true);
    try {
      const res = await fetch("/api/games", {
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      });
      if (res.ok) {
        const next = (await res.json()) as GamesSnapshot;
        if (Array.isArray(next.games) && next.games.length) setSnapshot(next);
      }
    } catch {
      // Network hiccup or a background tab being throttled - keep what we have.
    } finally {
      inFlight.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Ticks the "updated Xs ago" label and marks that we are past hydration.
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => void refresh(), POLL_MS);
    // A tab that has been in the background for a while is the most likely
    // place for the numbers to be stale, so catch up the moment it returns.
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const value = useMemo<LiveValue>(
    () => ({
      snapshot,
      refreshing,
      age: now === null ? null : Math.max(0, now - new Date(snapshot.updatedAt).getTime()),
      refresh: () => void refresh(),
    }),
    [snapshot, refreshing, now, refresh],
  );

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive(): LiveValue {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error("useLive must be used inside <LiveProvider>");
  return ctx;
}
