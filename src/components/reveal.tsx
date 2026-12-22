"use client";

import { useEffect, useRef, useState } from "react";

type Direction = "up" | "left" | "right" | "none";

const OFFSET: Record<Direction, string> = {
  up: "translate3d(0, 28px, 0)",
  left: "translate3d(-28px, 0, 0)",
  right: "translate3d(28px, 0, 0)",
  none: "none",
};

/**
 * Scroll-into-view reveal built on IntersectionObserver + a CSS transition.
 *
 * Deliberately not a motion library: this is ~40 lines, runs entirely on the
 * compositor, and keeps the client bundle small.
 */
export function Reveal({
  children,
  delay = 0,
  direction = "up",
  eager = false,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: Direction;
  /** Above the fold: animate with CSS alone, so content never waits for JS. */
  eager?: boolean;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || eager) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      // Fire slightly before the element reaches the viewport so the motion has
      // finished by the time it is properly in view.
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eager]);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={className}
      style={eager ? {
        "--reveal-from": OFFSET[direction],
        animation: `reveal-in 700ms var(--ease-out-expo) ${delay}ms backwards`,
      } as React.CSSProperties : {
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : OFFSET[direction],
        transition: `opacity 700ms var(--ease-out-expo) ${delay}ms, transform 700ms var(--ease-out-expo) ${delay}ms`,
        willChange: shown ? "auto" : "opacity, transform",
      }}
    >
      {children}
    </Tag>
  );
}
