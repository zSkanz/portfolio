"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * Restores the theme class after React remounts the root layout.
 *
 * Switching locale navigates between two instances of `[locale]/layout.tsx`,
 * which React treats as a root remount: it rebuilds `<html>` and clears the
 * `class` attribute, throwing away the `dark` class that ThemeScript had set.
 * The saved preference is still in localStorage, so the page would flip to
 * light while claiming to be dark.
 *
 * This runs in a layout effect - after React has committed its DOM changes but
 * before the browser paints - so the correct theme is never visible as a flash.
 */
export function ThemeGuard() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      // Blocked storage: fall through to the system preference.
    }

    const dark =
      saved === "dark" ||
      (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    const root = document.documentElement;
    if (root.classList.contains("dark") !== dark) {
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
    }
  }, [pathname]);

  return null;
}
