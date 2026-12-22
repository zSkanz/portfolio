"use client";

import { Bell, Crown, Rocket } from "lucide-react";
import Image from "next/image";

import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { RobloxGame } from "@/lib/types";

/** Stands in for GameCard while a game is private and Roblox has no data for it. */
export function ComingSoonCard({ game, t }: { game: RobloxGame; t: Dictionary }) {
  const isCreator = game.role === "creator";

  return (
    <article className="panel group flex h-full flex-col overflow-hidden rounded-3xl shadow-xl shadow-brand/20 ring-2 ring-brand/60 transition-all duration-400 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand/30">
      <div className="relative aspect-square overflow-hidden bg-surface-2">
        <Image
          src={game.iconUrl}
          alt={game.name}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 23vw"
          className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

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

        <div className="absolute inset-x-0 bottom-0 p-4">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white shadow-lg shadow-brand/40">
            <Rocket className="h-3.5 w-3.5" />
            {t.projects.comingSoon}
          </span>
          <h3 className="line-clamp-2 font-display text-xl font-bold leading-tight tracking-tight text-white drop-shadow">
            {game.name}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold text-brand">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
            {t.projects.inDevelopment}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {t.projects.comingSoonDescription}
          </p>
        </div>

        <a
          href="#waitlist"
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition-all duration-300 hover:shadow-xl hover:shadow-brand/30"
        >
          <Bell className="h-3.5 w-3.5" />
          {t.projects.notifyMe}
        </a>
      </div>
    </article>
  );
}
