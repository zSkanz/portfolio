import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { notFound } from "next/navigation";

import "../globals.css";

import { ThemeGuard } from "@/components/theme-guard";
import { ThemeScript } from "@/components/theme-script";
import { LOCALES, LOCALE_META, getDictionary, isLocale } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

// Only the "latin" subset is preloaded. It already covers every accented
// character used by en/pt-br/es/fr/de; the non-Latin locales (ru, zh, ja, hi,
// ar) fall back to the system UI font, which renders those scripts better than
// a partial webfont subset would - and saves every visitor the download.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f1d" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  const meta = LOCALE_META[locale];

  const title = `${SITE.name} | ${t.hero.subtitle}`;
  const description = t.hero.description;

  return {
    metadataBase: new URL(SITE.url),
    title: { default: title, template: `%s | ${SITE.name}` },
    description,
    applicationName: SITE.name,
    authors: [{ name: SITE.name, url: SITE.links.roblox }],
    creator: SITE.name,
    keywords: [
      "Roblox developer",
      "Roblox scripter",
      "Luau",
      "full-stack developer",
      "game development",
      "Skanz",
      "zSkanz",
    ],
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [LOCALE_META[l].htmlLang, `/${l}`]),
      ),
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url: `${SITE.url}/${locale}`,
      locale: meta.htmlLang.replace("-", "_"),
    },
    twitter: { card: "summary_large_image", title, description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const meta = LOCALE_META[locale];

  return (
    // No className on <html>: ThemeScript owns that attribute.
    //
    // React only patches attributes it actually renders, so leaving className
    // off here keeps it out of reconciliation. Passing one would make React
    // reset <html class> to the server value on every re-render - including the
    // soft navigation that switching locale performs - wiping the `dark` class
    // the script had added and snapping the page back to light.
    //
    // The font variables live on <body> instead; every rendered element is a
    // descendant, so they resolve exactly the same.
    <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <link rel="preconnect" href="https://tr.rbxcdn.com" />
        <link rel="dns-prefetch" href="https://games.roblox.com" />
      </head>
      <body className={`${inter.variable} ${outfit.variable}`}>
        <ThemeGuard />
        {children}
      </body>
    </html>
  );
}
