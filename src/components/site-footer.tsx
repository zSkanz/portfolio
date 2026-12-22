"use client";

import { ArrowUp, Github, Mail, MessageCircle } from "lucide-react";

import { useT } from "@/components/i18n-provider";
import { useLive } from "@/components/live-provider";
import { compact } from "@/lib/format";
import { SITE } from "@/lib/site";

const NAV = ["home", "about", "skills", "projects", "contact"] as const;

export function SiteFooter() {
  const t = useT();
  const { snapshot } = useLive();

  const navLabels: Record<(typeof NAV)[number], string> = {
    home: t.nav.home,
    about: t.nav.about,
    skills: t.nav.skills,
    projects: t.nav.projects,
    contact: t.nav.contact,
  };

  // Featured entries first, then whatever else has the most visits.
  const popular = snapshot.games
    .filter((g) => !g.comingSoon)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.visits - a.visits)
    .slice(0, 5);

  return (
    <footer className="relative border-t border-line/50 bg-surface/30 backdrop-blur-xl">
      <div className="shell py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-sm font-black text-white">
                S
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                {SITE.name}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">{t.footer.description}</p>
            <p className="tnum mt-3 text-sm font-medium text-ink">
              {t.footer.visitStats.replace("{visits}", `${compact(snapshot.totalVisits)}+`)}
            </p>

            <div className="mt-5 flex gap-2">
              <IconLink href={SITE.links.github} label={t.contact.github}>
                <Github className="h-4 w-4" />
              </IconLink>
              <IconLink href={SITE.links.discord} label={t.contact.discord}>
                <MessageCircle className="h-4 w-4" />
              </IconLink>
              <IconLink href={`mailto:${SITE.email}`} label={t.contact.email}>
                <Mail className="h-4 w-4" />
              </IconLink>
            </div>
          </div>

          <nav aria-label={t.footer.navigation}>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-ink">
              {t.footer.navigation}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="text-sm text-ink-soft transition-colors hover:text-brand"
                  >
                    {navLabels[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-ink">
              {t.footer.popularGames}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {popular.map((game) => (
                <li key={game.universeId}>
                  <a
                    href={game.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline gap-2 text-sm text-ink-soft transition-colors hover:text-brand"
                  >
                    <span className="truncate">{game.name}</span>
                    <span className="tnum shrink-0 text-xs text-ink-soft/60">
                      {compact(game.visits)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-ink">
              {t.footer.about}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>{t.footer.fullStackDev}</li>
              <li>{t.footer.robloxSpecialist}</li>
              <li>{t.footer.gameDev}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line/50 pt-6 sm:flex-row">
          <p className="text-xs text-ink-soft">
            © {new Date().getFullYear()} {SITE.name}. {t.footer.rights}
          </p>
          <a
            href="#home"
            aria-label={t.nav.home}
            className="grid h-9 w-9 place-items-center rounded-xl border border-line/60 text-ink-soft transition-colors hover:border-brand/50 hover:text-brand"
          >
            <ArrowUp className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-xl border border-line/60 bg-surface/50 text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/50 hover:text-brand"
    >
      {children}
    </a>
  );
}
