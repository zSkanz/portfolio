"use client";

import { Check, Loader2, Send } from "lucide-react";
import { useState } from "react";

import { Reveal } from "@/components/reveal";
import { useI18n } from "@/components/i18n-provider";

type State = "idle" | "loading" | "success" | "duplicate" | "error";

export function Waitlist() {
  const { t, locale } = useI18n();
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "");

    setState("loading");
    setMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: String(data.get("name") ?? ""),
          website: String(data.get("website") ?? ""),
          locale,
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | { ok: boolean; status?: string; error?: string }
        | null;

      if (res.ok && json?.ok) {
        const duplicate = json.status === "duplicate";
        setState(duplicate ? "duplicate" : "success");
        setMessage(duplicate ? t.waitlist.emailExists : t.waitlist.successMessage);
        if (!duplicate) form.reset();
        return;
      }

      setState("error");
      setMessage(
        json?.error === "invalid_email" ? t.waitlist.invalidEmail : t.waitlist.errorGeneric,
      );
    } catch {
      setState("error");
      setMessage(t.waitlist.errorGeneric);
    }
  }

  const busy = state === "loading";
  const done = state === "success";

  return (
    <section id="waitlist" className="relative pb-24">
      <div className="shell">
        <Reveal>
          <div className="panel panel-glow relative overflow-hidden rounded-3xl p-8 sm:p-12">
            {/* Soft brand wash behind the form */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 start-1/2 h-64 w-[34rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[90px] rtl:translate-x-1/2"
            />

            <div className="relative mx-auto max-w-xl text-center">
              <h2 className="font-display text-[clamp(1.6rem,4vw,2.25rem)] font-black tracking-tighter text-ink">
                {t.waitlist.title}
              </h2>
              <p className="mt-3 text-ink-soft">{t.waitlist.description}</p>

              <form onSubmit={onSubmit} className="mt-8 space-y-3" noValidate>
                {/* Honeypot: hidden from people, irresistible to bots. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={80}
                    placeholder={t.waitlist.namePlaceholder}
                    className="h-12 flex-1 rounded-xl border border-line/70 bg-surface/60 px-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-brand"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    placeholder={t.waitlist.emailPlaceholder}
                    className="h-12 flex-1 rounded-xl border border-line/70 bg-surface/60 px-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-brand"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy || done}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-soft text-sm font-semibold text-white shadow-lg shadow-brand/25 transition-all duration-300 hover:shadow-xl hover:shadow-brand/35 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:px-8"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {done && <Check className="h-4 w-4" />}
                  {!busy && !done && <Send className="h-4 w-4" />}
                  {busy ? t.waitlist.submitting : t.waitlist.submitButton}
                </button>
              </form>

              <p
                role="status"
                aria-live="polite"
                className={`mt-4 min-h-5 text-sm font-medium ${
                  state === "success"
                    ? "text-emerald-500"
                    : state === "error"
                      ? "text-rose-500"
                      : "text-ink-soft"
                }`}
              >
                {message}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
