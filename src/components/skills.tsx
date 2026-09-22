import { Boxes, Code2, Gamepad2, Layers, MonitorSmartphone, Workflow } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function Skills({ t }: { t: Dictionary }) {
  const skills = [
    { icon: Code2, title: t.features.luauTitle, desc: t.features.luauDesc, hue: "brand" },
    { icon: Layers, title: t.features.webDevTitle, desc: t.features.webDevDesc, hue: "accent" },
    { icon: Boxes, title: t.features.apiTitle, desc: t.features.apiDesc, hue: "emerald" },
    {
      icon: Gamepad2,
      title: t.features.databaseTitle,
      desc: t.features.databaseDesc,
      hue: "amber",
    },
    {
      icon: MonitorSmartphone,
      title: t.features.deploymentTitle,
      desc: t.features.deploymentDesc,
      hue: "rose",
    },
    {
      icon: Workflow,
      title: t.features.optimizationTitle,
      desc: t.features.optimizationDesc,
      hue: "violet",
    },
  ] as const;

  const hues: Record<(typeof skills)[number]["hue"], string> = {
    brand: "text-brand bg-brand/10",
    accent: "text-accent bg-accent/10",
    emerald: "text-emerald-500 dark:text-emerald-400 bg-emerald-500/10",
    amber: "text-amber-500 bg-amber-500/10",
    rose: "text-rose-500 dark:text-rose-400 bg-rose-500/10",
    violet: "text-violet-500 dark:text-violet-400 bg-violet-500/10",
  };

  return (
    <section id="skills" className="section-pad relative">
      <div className="shell">
        <SectionHeading
          eyebrow={t.nav.skills}
          title={t.features.title}
          description={t.features.description}
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map(({ icon: Icon, title, desc, hue }, i) => (
            <Reveal as="li" key={title} delay={i * 70}>
              <article className="panel panel-glow group h-full rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1.5">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${hues[hue]}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-ink">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{desc}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
