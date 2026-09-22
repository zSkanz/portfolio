import type { MetadataRoute } from "next";

import { LOCALES, LOCALE_META } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return LOCALES.map((locale) => ({
    url: `${SITE.url}/${locale}`,
    lastModified,
    changeFrequency: "daily",
    priority: locale === "en" ? 1 : 0.8,
    alternates: {
      languages: Object.fromEntries(
        LOCALES.map((l) => [LOCALE_META[l].htmlLang, `${SITE.url}/${l}`]),
      ),
    },
  }));
}
