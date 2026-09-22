"use client";

import { Moon, Sun } from "lucide-react";
import { useCallback } from "react";

/**
 * The icon is chosen purely by the `.dark` class that ThemeScript already set
 * before first paint, so the correct one is painted immediately - no React
 * state, no post-hydration swap, no flicker.
 */
export function ThemeToggle({ label }: { label: string }) {
  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    root.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private mode / blocked storage: the toggle still works for this visit.
    }
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl border border-line/60 bg-surface/60 text-ink-soft transition-colors hover:border-brand/50 hover:text-ink"
    >
      <Sun className="col-start-1 row-start-1 h-4 w-4 rotate-0 scale-100 opacity-100 transition-all duration-300 dark:-rotate-90 dark:scale-0 dark:opacity-0" />
      <Moon className="col-start-1 row-start-1 h-4 w-4 rotate-90 scale-0 opacity-0 transition-all duration-300 dark:rotate-0 dark:scale-100 dark:opacity-100" />
    </button>
  );
}
