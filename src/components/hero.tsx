"use client";

import { ArrowDown, ChevronDown, Download, Gamepad2, Heart, Radio, Users } from "lucide-react";

import { useT } from "@/components/i18n-provider";
import { AnimatedNumber } from "@/components/animated-number";
import { useLive } from "@/components/live-provider";
import { Reveal } from "@/components/reveal";
import { compact, grouped } from "@/lib/format";
import { SITE } from "@/lib/site";

export function Hero() {
  const t = useT();
  const { snapshot } = useLive();

  const stats = [
    {
      key: "visits",
      icon: Gamepad2,
      value: snapshot.totalVisits,
      format: compact,
      label: t.hero.visitStats,
      accent: "text-brand",
    },
    {
      key: "players",
      icon: Users,
      value: snapshot.totalActivePlayers,
      format: grouped,
      label: t.hero.activePlayersStats,
      accent: "text-emerald-500 dark:text-emerald-400",
      live: true,
    },
    {
      key: "favorites",
      icon: Heart,
      value: snapshot.totalFavorites,
      format: compact,
      label: t.hero.favoritesStats,
      accent: "text-rose-500 dark:text-rose-400",
    },
    {
      key: "games",
      icon: Radio,
      value: snapshot.games.filter((g) => !g.comingSoon).length,
      format: grouped,
      label: t.hero.gamesStats,
      accent: "text-accent",
    },
  ] as const;

  return (
    <section id="home" className="relative flex min-h-svh flex-col justify-center pt-24 pb-16">
      <div className="shell">
        <Reveal eager className="mb-6 flex justify-center" delay={0}>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {t.hero.liveBadge}
          </span>
        </Reveal>

        <Reveal eager delay={60}>
          <h1 className="text-center font-display text-[clamp(3.5rem,13vw,9rem)] font-black leading-[0.9] tracking-tighter">
            <span className="text-gradient">{t.hero.title}</span>
          </h1>
        </Reveal>

        <Reveal eager delay={120}>
          <p className="mt-4 text-center font-display text-[clamp(1.05rem,3vw,1.75rem)] font-semibold tracking-tight text-ink-soft">
            {t.hero.subtitle}
          </p>
        </Reveal>

        <Reveal eager delay={180}>
          <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-ink-soft/90 sm:text-lg">
            {t.hero.description}
          </p>
        </Reveal>

        <Reveal eager delay={240}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-brand/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-brand/35"
            >
              {t.hero.ctaButton}
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <a
              href={SITE.resume}
              download
              className="inline-flex items-center gap-2 rounded-2xl border border-line/70 bg-surface/50 px-6 py-3.5 text-sm font-semibold text-ink backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/50"
            >
              <Download className="h-4 w-4" />
              {t.hero.downloadResume}
            </a>
          </div>
        </Reveal>

        <Reveal eager delay={320}>
          <dl className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stats.map(({ key, icon: Icon, value, format, label, accent, ...rest }) => (
              <div
                key={key}
                className="panel panel-glow rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="mb-3 flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${accent}`} />
                  {"live" in rest && rest.live && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                  )}
                </div>
                <dd className="tnum font-display text-[clamp(1.6rem,4.5vw,2.4rem)] font-black leading-none tracking-tight text-ink">
                  <AnimatedNumber value={value} format={format} />
                </dd>
                <dt className="mt-2 text-xs font-medium leading-snug text-ink-soft">{label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <a
        href="#about"
        aria-label={t.hero.scrollDown}
        className="absolute inset-x-0 bottom-6 mx-auto flex w-fit flex-col items-center gap-1 text-ink-soft/70 transition-colors hover:text-ink"
      >
        <span className="text-[11px] font-medium tracking-wide">{t.hero.scrollDown}</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
