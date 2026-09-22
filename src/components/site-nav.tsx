"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { useI18n } from "@/components/i18n-provider";

const SECTIONS = ["home", "about", "skills", "projects", "contact"] as const;
type Section = (typeof SECTIONS)[number];

export function SiteNav() {
  const { t, locale } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<Section>("home");
  const [open, setOpen] = useState(false);

  const labels: Record<Section, string> = {
    home: t.nav.home,
    about: t.nav.about,
    skills: t.nav.skills,
    projects: t.nav.projects,
    contact: t.nav.contact,
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Position-based rather than IntersectionObserver: a section taller than
    // the viewport never reaches a meaningful intersection ratio, which left
    // long sections like Projects permanently unhighlighted.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.scrollY + window.innerHeight * 0.35;
      let current: Section = SECTIONS[0];
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= line) current = id;
      }
      // At the very bottom the last section may still start below the line.
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        current = SECTIONS[SECTIONS.length - 1];
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    // Stop the page scrolling behind the open mobile sheet.
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function go(id: Section) {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-line/50 bg-canvas/70 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
      >
        <nav className="shell flex h-16 items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => go("home")}
            className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-sm font-black text-white shadow-lg shadow-brand/25 transition-transform duration-300 group-hover:scale-110">
              S
            </span>
            <span className="text-ink">Skanz</span>
          </button>

          <ul className="hidden items-center gap-1 md:flex">
            {SECTIONS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  aria-current={active === id ? "page" : undefined}
                  className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active === id ? "text-ink" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {labels[id]}
                  <span
                    className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-brand to-accent transition-transform duration-300 ${
                      active === id ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <LocaleSwitcher current={locale} label={t.nav.language} />
            <ThemeToggle label={t.nav.toggleTheme} />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t.nav.menu}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line/60 bg-surface/60 text-ink-soft md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile sheet */}
      <div
        className={`fixed inset-0 z-60 md:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={t.nav.close}
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`panel absolute inset-y-0 end-0 w-72 max-w-[82vw] p-6 transition-transform duration-400 ease-[var(--ease-out-expo)] ${
            open ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
          }`}
        >
          <div className="mb-8 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.nav.close}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line/60 text-ink-soft"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="space-y-1">
            {SECTIONS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  className={`w-full rounded-xl px-4 py-3 text-start text-base font-medium transition-colors ${
                    active === id ? "bg-brand/12 text-ink" : "text-ink-soft hover:bg-surface-2/60"
                  }`}
                >
                  {labels[id]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
