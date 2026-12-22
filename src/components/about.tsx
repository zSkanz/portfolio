"use client";

import { Code2, Rocket, Sparkles, Trophy } from "lucide-react";

import { useT } from "@/components/i18n-provider";
import { AnimatedNumber } from "@/components/animated-number";
import { useLive } from "@/components/live-provider";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { compact, grouped } from "@/lib/format";

/** Games at or above a billion visits get called out as "major". */
const MAJOR_THRESHOLD = 1_000_000_000;

export function About({ years }: { years: number }) {
  const t = useT();
  const { snapshot } = useLive();
  const major = snapshot.games.filter((g) => g.visits >= MAJOR_THRESHOLD).length;

  const cards = [
    {
      icon: Rocket,
      title: t.about.experience,
      value: `${years}+ ${t.about.years}`,
      tone: "from-brand/20 to-brand/5 text-brand",
    },
    {
      icon: Code2,
      title: t.about.languages,
      value: t.about.languagesList,
      tone: "from-accent/20 to-accent/5 text-accent",
    },
    {
      icon: Sparkles,
      title: t.about.specialties,
      value: t.about.specialtiesList,
      tone: "from-emerald-500/20 to-emerald-500/5 text-emerald-500 dark:text-emerald-400",
    },
  ];

  const achievements = [
    { label: t.about.gameVisits, value: snapshot.totalVisits, format: compact },
    { label: t.about.projects, value: snapshot.games.filter((g) => !g.comingSoon).length, format: grouped },
    { label: t.about.majorGames, value: major, format: grouped },
  ];

  return (
    <section id="about" className="section-pad relative">
      <div className="shell">
        <SectionHeading eyebrow={t.nav.about} title={t.about.title} />

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="space-y-5 text-base leading-relaxed text-ink-soft sm:text-[1.0625rem]">
            <Reveal as="span" className="block">
              {t.about.description1}
            </Reveal>

            <Reveal as="span" className="block" delay={80}>
              {t.about.description2}{" "}
              <strong className="tnum font-display font-black text-ink">
                <AnimatedNumber value={snapshot.totalVisits} format={compact} />+
              </strong>{" "}
              {t.about.gameVisits.toLowerCase()}.
            </Reveal>

            <Reveal as="span" className="block" delay={160}>
              {t.about.description3}
            </Reveal>

            <Reveal delay={240}>
              <div className="panel mt-8 grid grid-cols-3 divide-x divide-line/50 rounded-2xl p-1 rtl:divide-x-reverse">
                {achievements.map(({ label, value, format }) => (
                  <div key={label} className="px-3 py-4 text-center">
                    <div className="tnum font-display text-2xl font-black tracking-tight text-ink sm:text-3xl">
                      <AnimatedNumber value={value} format={format} />
                    </div>
                    <div className="mt-1 text-[11px] font-medium leading-tight text-ink-soft">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="space-y-4">
            {cards.map(({ icon: Icon, title, value, tone }, i) => (
              <Reveal key={title} direction="right" delay={i * 90}>
                <div className="panel panel-glow group flex items-start gap-4 rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1">
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tone}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide text-ink-soft">
                      {title}
                    </h3>
                    <p className="mt-1 font-display text-lg font-bold tracking-tight text-ink">
                      {value}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal direction="right" delay={280}>
              <div className="panel flex items-center gap-3 rounded-2xl p-5">
                <Trophy className="h-6 w-6 shrink-0 text-amber-500" />
                <p className="text-sm text-ink-soft">
                  <strong className="font-semibold text-ink">{t.about.achievements}</strong>
                  {" — "}
                  <span className="tnum">
                    <AnimatedNumber value={snapshot.totalFavorites} format={compact} />
                  </span>{" "}
                  {t.projects.favorites.toLowerCase()}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
