"use client";

import { ExternalLink, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

import { useT } from "@/components/i18n-provider";
import { AnimatedNumber } from "@/components/animated-number";
import { ComingSoonCard } from "@/components/coming-soon-card";
import { GameCard } from "@/components/game-card";
import { useLive } from "@/components/live-provider";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { compact, grouped } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

type Filter = "all" | "creator" | "contributor";

export function Projects() {
  const t = useT();
  const { snapshot, refreshing, age, refresh } = useLive();
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { key: Filter; label: string; count: number }[] = useMemo(() => {
    const creator = snapshot.games.filter((g) => g.role === "creator").length;
    return [
      { key: "all", label: t.projects.filterAll, count: snapshot.games.length },
      { key: "creator", label: t.projects.creator, count: creator },
      { key: "contributor", label: t.projects.contributor, count: snapshot.games.length - creator },
    ];
  }, [snapshot.games, t]);

  const visible = useMemo(
    () => (filter === "all" ? snapshot.games : snapshot.games.filter((g) => g.role === filter)),
    [snapshot.games, filter],
  );

  return (
    <section id="projects" className="section-pad relative">
      <div className="shell">
        <SectionHeading
          eyebrow={t.nav.projects}
          title={t.projects.title}
          align="center"
          description={
            <>
              {t.projects.description}{" "}
              <strong className="tnum font-display font-black text-ink">
                <AnimatedNumber value={snapshot.totalVisits} format={compact} />
              </strong>{" "}
              {t.projects.visitsCombined}
              {" · "}
              <strong className="tnum font-display font-black text-emerald-500 dark:text-emerald-400">
                <AnimatedNumber value={snapshot.totalActivePlayers} format={grouped} />
              </strong>{" "}
              {t.projects.playersOnline}
            </>
          }
        />

        <Reveal delay={200}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <div className="panel inline-flex rounded-2xl p-1">
              {filters.map(({ key, label, count }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={filter === key}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    filter === key
                      ? "bg-gradient-to-r from-brand to-brand-soft text-white shadow-lg shadow-brand/20"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {label}
                  <span className="tnum ms-1.5 text-xs opacity-70">{count}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              title={t.projects.autoRefresh}
              className="inline-flex items-center gap-2 rounded-2xl border border-line/60 bg-surface/50 px-4 py-2.5 text-xs font-medium text-ink-soft transition-colors hover:border-brand/50 hover:text-ink disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? t.projects.refreshing : <FreshnessLabel t={t} age={age} />}
            </button>
          </div>
        </Reveal>

        {visible.length === 0 ? (
          <Reveal delay={120}>
            <div className="panel mx-auto mt-12 max-w-md rounded-3xl p-8 text-center">
              <h3 className="font-display text-xl font-bold text-ink">{t.projects.errorTitle}</h3>
              <p className="mt-2 text-sm text-ink-soft">{t.projects.errorDescription}</p>
              <a
                href={SITE.links.roblox}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white"
              >
                {t.projects.visitProfile}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((game, i) => (
              <Reveal as="li" key={game.universeId} delay={Math.min(i, 7) * 60}>
                {game.comingSoon ? (
                  <ComingSoonCard game={game} t={t} />
                ) : (
                  <GameCard game={game} t={t} />
                )}
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/**
 * Shows how old the numbers are. Renders the static label until the first
 * client tick so the server and client markup agree.
 */
function FreshnessLabel({ t, age }: { t: Dictionary; age: number | null }) {
  if (age === null) return <>{t.projects.autoRefresh}</>;

  const seconds = Math.floor(age / 1000);
  if (seconds < 90) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        {t.projects.live}
      </span>
    );
  }
  return <>{t.projects.autoRefresh}</>;
}
