import { notFound } from "next/navigation";

import { About } from "@/components/about";
import { Backdrop } from "@/components/backdrop";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { I18nProvider } from "@/components/i18n-provider";
import { LiveProvider } from "@/components/live-provider";
import { Projects } from "@/components/projects";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { Skills } from "@/components/skills";
import { Waitlist } from "@/components/waitlist";
import { compact } from "@/lib/format";
import { getDictionary, isLocale } from "@/lib/i18n/dictionaries";
import { getGamesSnapshot } from "@/lib/roblox";
import { SITE, yearsOfExperience } from "@/lib/site";

/** Regenerate the HTML once a minute; the client poller keeps it live after that. */
export const revalidate = 60;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const t = getDictionary(locale);
  const snapshot = await getGamesSnapshot();
  const years = yearsOfExperience();

  return (
    <>
      <Backdrop />

      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-100 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.a11y.skip}
      </a>

      <I18nProvider t={t} locale={locale}>
        <LiveProvider initial={snapshot}>
          <SiteNav />

          <main>
            <Hero />
            <About years={years} />
            {/* Skills is a server component: its strings ship as plain markup. */}
            <Skills t={t} />
            <Projects />
            <Contact />
            <Waitlist />
          </main>

          <SiteFooter />
        </LiveProvider>
      </I18nProvider>

      <StructuredData
        locale={locale}
        description={t.hero.description}
        jobTitle={t.hero.subtitle}
        totalVisits={snapshot.totalVisits}
        games={snapshot.games
          .filter((g) => !g.comingSoon)
          .map((g) => ({ name: g.name, url: g.url }))}
      />
    </>
  );
}

/**
 * Person + ItemList JSON-LD. The old site was a client-rendered SPA, so search
 * engines saw an empty <div>; everything here ships in the initial HTML.
 */
function StructuredData({
  locale,
  description,
  jobTitle,
  totalVisits,
  games,
}: {
  locale: string;
  description: string;
  jobTitle: string;
  totalVisits: number;
  games: { name: string; url: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE.url}/#person`,
        name: SITE.name,
        alternateName: SITE.handle,
        jobTitle,
        description,
        email: `mailto:${SITE.email}`,
        url: `${SITE.url}/${locale}`,
        sameAs: [SITE.links.github, SITE.links.roblox, SITE.links.discord],
        knowsAbout: ["Roblox", "Luau", "Game Development", "TypeScript", "Full-stack Development"],
      },
      {
        "@type": "ItemList",
        name: `${SITE.name} — Roblox portfolio`,
        description: `Roblox experiences with ${compact(totalVisits)}+ combined visits.`,
        numberOfItems: games.length,
        itemListElement: games.map((game, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: game.name,
          url: game.url,
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Game names come from Roblox: escape "<" so one can never close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
