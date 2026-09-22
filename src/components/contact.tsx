"use client";

import { ArrowRight, Check, Copy, Github, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";

import { useT } from "@/components/i18n-provider";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

export function Contact() {
  const t = useT();

  return (
    <section id="contact" className="section-pad relative">
      <div className="shell">
        <SectionHeading
          eyebrow={t.nav.contact}
          title={t.contact.title}
          description={t.contact.description}
          align="center"
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <Reveal>
            <ChannelCard
              t={t}
              href={SITE.links.discord}
              icon={<MessageCircle className="h-6 w-6" />}
              label={t.contact.discord}
              handle={SITE.discord}
              description={t.contact.discordDesc}
              accent="#5865F2"
              online
            />
          </Reveal>

          <Reveal delay={90}>
            <ChannelCard
              t={t}
              href={`mailto:${SITE.email}`}
              icon={<Mail className="h-6 w-6" />}
              label={t.contact.email}
              handle={SITE.email}
              description={t.contact.emailDesc}
              accent="var(--color-brand)"
            />
          </Reveal>
        </div>

        <Reveal delay={180}>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <SmallLink
              href={SITE.links.github}
              icon={<Github className="h-5 w-5" />}
              label={t.contact.github}
              value={`@${SITE.handle}`}
            />
            <SmallLink
              href={SITE.links.roblox}
              icon={<RobloxMark className="h-5 w-5" />}
              label={t.contact.roblox}
              value={SITE.name}
            />
          </div>
        </Reveal>

        <Reveal delay={260}>
          <div className="panel mx-auto mt-12 flex w-fit max-w-full flex-col items-center gap-4 rounded-2xl px-6 py-5 text-center sm:flex-row">
            <span className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>
              <span className="font-medium text-ink">{t.contact.available}</span>
            </span>
            <span className="hidden h-6 w-px bg-line/60 sm:block" />
            <span className="text-ink-soft">{t.contact.availableSub}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ChannelCard({
  t,
  href,
  icon,
  label,
  handle,
  description,
  accent,
  online,
}: {
  t: Dictionary;
  href: string;
  icon: React.ReactNode;
  label: string;
  handle: string;
  description: string;
  accent: string;
  online?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(handle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1_800);
    } catch {
      // Clipboard blocked (insecure context / denied) - the link still works.
    }
  }

  return (
    <div className="panel panel-glow group relative h-full rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <span
          className="grid h-12 w-12 place-items-center rounded-2xl text-white"
          style={{ background: accent }}
        >
          {icon}
        </span>
        {online && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            {t.contact.online}
          </span>
        )}
      </div>

      <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink">{label}</h3>

      <div className="mt-1 flex items-center gap-2">
        <p
          className="truncate font-display text-lg font-bold tracking-tight sm:text-2xl"
          style={{ color: accent }}
        >
          <bdi>{handle}</bdi>
        </p>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? t.contact.copied : t.contact.copy}
          title={copied ? t.contact.copied : t.contact.copy}
          className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line/60 text-ink-soft transition-colors hover:border-brand/50 hover:text-ink"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{description}</p>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition-all duration-300 group-hover:gap-3.5"
        style={{ color: accent }}
      >
        {/* Stretched link: the whole card is clickable, the copy button is not. */}
        <span className="absolute inset-0 rounded-3xl" aria-hidden />
        {t.contact.sendMessage}
        <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
      </a>
    </div>
  );
}

function SmallLink({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="panel panel-glow group flex items-center gap-4 rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2/70 text-ink transition-transform duration-300 group-hover:scale-110">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium uppercase tracking-wide text-ink-soft">
          {label}
        </span>
        <span className="block truncate font-display font-bold text-ink">
          <bdi>{value}</bdi>
        </span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100" />
    </a>
  );
}

function RobloxMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M4.97 0 0 18.9 19.03 24 24 5.1 4.97 0Zm6.13 9.03 4.9 1.31-1.32 4.9-4.9-1.31 1.32-4.9Z" />
    </svg>
  );
}
