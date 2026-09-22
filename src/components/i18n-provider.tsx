"use client";

import { createContext, useContext } from "react";

import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";

interface I18nValue {
  t: Dictionary;
  locale: Locale;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Carries the dictionary across the server/client boundary exactly once.
 *
 * Passing `t` as a prop to each client component looks harmless, but React
 * serializes it separately per boundary - the dictionary ended up in the RSC
 * payload ten times over. One provider, one copy.
 */
export function I18nProvider({
  t,
  locale,
  children,
}: {
  t: Dictionary;
  locale: Locale;
  children: React.ReactNode;
}) {
  return <I18nContext.Provider value={{ t, locale }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export function useT(): Dictionary {
  return useI18n().t;
}
