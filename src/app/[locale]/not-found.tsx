import Link from "next/link";

import { Backdrop } from "@/components/backdrop";

export default function NotFound() {
  return (
    <>
      <Backdrop />
      <main className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <p className="font-display text-[clamp(5rem,20vw,11rem)] font-black leading-none tracking-tighter text-gradient">
            404
          </p>
          <p className="mt-2 text-lg text-ink-soft">This page does not exist.</p>
          <Link
            href="/en"
            className="mt-8 inline-flex rounded-2xl bg-gradient-to-r from-brand to-brand-soft px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/25"
          >
            Back to portfolio
          </Link>
        </div>
      </main>
    </>
  );
}
