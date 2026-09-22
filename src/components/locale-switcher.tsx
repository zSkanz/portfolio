"use client";

import { Check, Globe } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/dictionaries";

export function LocaleSwitcher({ current, label }: { current: Locale; label: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function select(locale: Locale) {
    setOpen(false);
    if (locale === current) return;
    // Swap only the locale segment so deep links survive the switch.
    const rest = pathname.split("/").slice(2).join("/");
    document.cookie = `locale=${locale};path=/;max-age=31536000;samesite=lax`;
    router.push(`/${locale}${rest ? `/${rest}` : ""}`);
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex h-9 items-center gap-1.5 rounded-xl border border-line/60 bg-surface/60 px-2.5 text-ink-soft transition-colors hover:border-brand/50 hover:text-ink"
      >
        <Globe className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">
          {current === "pt-br" ? "PT" : current.toUpperCase()}
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="panel absolute end-0 top-11 z-50 max-h-80 w-48 overflow-y-auto rounded-2xl p-1.5 shadow-2xl shadow-black/20"
        >
          {LOCALES.map((locale) => {
            const meta = LOCALE_META[locale];
            const active = locale === current;
            return (
              <li key={locale}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => select(locale)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                    active ? "bg-brand/12 text-ink" : "text-ink-soft hover:bg-surface-2/70 hover:text-ink"
                  }`}
                >
                  <span aria-hidden className="text-base leading-none">
                    {meta.flag}
                  </span>
                  <span className="flex-1 text-start">{meta.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-brand" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
