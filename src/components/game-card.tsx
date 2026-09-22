"use client";

import { Crown, ExternalLink, Eye, Heart, ThumbsUp, Users } from "lucide-react";
import Image from "next/image";

import { AnimatedNumber } from "@/components/animated-number";
import { compact, grouped } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { RobloxGame } from "@/lib/types";

export function GameCard({ game, t }: { game: RobloxGame; t: Dictionary }) {
  const isCreator = game.role === "creator";
  const online = game.playing > 0;

  return (
    <article className="panel panel-glow group flex h-full flex-col overflow-hidden rounded-3xl transition-all duration-400 hover:-translate-y-1.5">
      <div className="relative aspect-square overflow-hidden bg-surface-2">
        <Image
          src={game.iconUrl}
          alt={game.name}
          title={game.rawName}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 23vw"
          className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105"
          // Roblox CDN icons are already square and optimized; skipping the
          // Next optimizer avoids a per-image function invocation.
          unoptimized
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <span
          className={`absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
            isCreator
              ? "bg-amber-400/90 text-amber-950"
              : "bg-white/15 text-white ring-1 ring-white/25"
          }`}
        >
          {isCreator && <Crown className="h-3 w-3" />}
          {isCreator ? t.projects.creator : t.projects.contributor}
        </span>

        {online && (
          <span className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            <span className="tnum">
              <AnimatedNumber value={game.playing} format={grouped} />
            </span>
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="line-clamp-2 font-display text-lg font-bold leading-tight tracking-tight text-white drop-shadow">
            {game.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-white/70">{game.creator}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <dl className="grid grid-cols-2 gap-2">
          <Stat icon={Eye} label={t.projects.visits} value={game.visits} format={compact} />
          <Stat
            icon={Users}
            label={t.projects.playing}
            value={game.playing}
            format={grouped}
            tone={online ? "text-emerald-500 dark:text-emerald-400" : undefined}
          />
          <Stat icon={Heart} label={t.projects.favorites} value={game.favorites} format={compact} />
          <div className="rounded-xl bg-surface-2/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-ink-soft">
              <ThumbsUp className="h-3 w-3" />
              {t.projects.rating}
            </div>
            <div className="tnum mt-1 font-display text-base font-bold text-ink">
              {game.rating === null ? "—" : `${game.rating}%`}
            </div>
            {game.rating !== null && (
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-accent transition-[width] duration-700 ease-[var(--ease-out-expo)]"
                  style={{ width: `${game.rating}%` }}
                />
              </div>
            )}
          </div>
        </dl>

        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition-all duration-300 hover:shadow-xl hover:shadow-brand/30"
        >
          {t.projects.playOnRoblox}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  format,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  format: (n: number) => string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl bg-surface-2/60 px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-ink-soft">
        <Icon className="h-3 w-3" />
        {label}
      </dt>
      <dd className={`tnum mt-1 font-display text-base font-bold ${tone ?? "text-ink"}`}>
        <AnimatedNumber value={value} format={format} />
      </dd>
    </div>
  );
}
