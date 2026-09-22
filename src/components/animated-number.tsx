"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1_600;

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Counts up to `value` the first time it scrolls into view, then tweens between
 * updates as live data arrives.
 *
 * The first client render intentionally matches the server render exactly - the
 * animation only starts afterwards, so there is no hydration mismatch and the
 * real number is in the HTML for crawlers.
 */
export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const displayRef = useRef(value);
  const started = useRef(false);
  const frame = useRef<number | null>(null);

  displayRef.current = display;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const animate = (from: number, to: number) => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      if (from === to) return;
      if (prefersReducedMotion()) {
        setDisplay(to);
        return;
      }
      const start = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - start) / DURATION_MS);
        setDisplay(from + (to - from) * easeOutExpo(p));
        if (p < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    };

    if (!started.current) {
      // First run: wait until it is actually on screen so the count-up is seen.
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting || started.current) return;
          started.current = true;
          observer.disconnect();
          animate(0, value);
        },
        { threshold: 0.2 },
      );
      observer.observe(el);
      return () => {
        observer.disconnect();
        if (frame.current !== null) cancelAnimationFrame(frame.current);
      };
    }

    animate(displayRef.current, value);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value]);

  return (
    <span ref={ref} className={className} suppressHydrationWarning>
      {format(display)}
    </span>
  );
}
