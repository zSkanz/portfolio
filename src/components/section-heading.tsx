import { Reveal } from "@/components/reveal";

/** The shared eyebrow + title + rule block that opens every section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
}: {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  align?: "start" | "center";
}) {
  const centered = align === "center";

  return (
    <div className={centered ? "text-center" : ""}>
      <Reveal>
        <span
          className={`inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand ${
            centered ? "mx-auto" : ""
          }`}
        >
          {eyebrow}
        </span>
      </Reveal>

      <Reveal delay={80}>
        <h2 className="mt-4 font-display text-[clamp(2rem,5.5vw,3.25rem)] font-black leading-[1.05] tracking-tighter text-ink">
          {title}
        </h2>
      </Reveal>

      {description && (
        <Reveal delay={140}>
          <p
            className={`mt-4 max-w-2xl text-base leading-relaxed text-ink-soft ${
              centered ? "mx-auto" : ""
            }`}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
