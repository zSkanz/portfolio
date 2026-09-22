import { NextResponse, type NextRequest } from "next/server";

import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n/dictionaries";

const COOKIE = "locale";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Maps a bare language tag onto the locale we actually ship. */
function normalize(tag: string): Locale | null {
  const lower = tag.toLowerCase();
  if ((LOCALES as readonly string[]).includes(lower)) return lower as Locale;
  const base = lower.split("-")[0];
  if (base === "pt") return "pt-br";
  if ((LOCALES as readonly string[]).includes(base)) return base as Locale;
  return null;
}

/** Picks the best locale from the cookie, then Accept-Language, then English. */
function detect(req: NextRequest): Locale {
  const saved = req.cookies.get(COOKIE)?.value;
  if (saved) {
    const hit = normalize(saved);
    if (hit) return hit;
  }

  const header = req.headers.get("accept-language");
  if (header) {
    const ranked = header
      .split(",")
      .map((part) => {
        const [tag, q] = part.trim().split(";q=");
        return { tag: tag.trim(), q: q ? Number.parseFloat(q) : 1 };
      })
      .filter((entry) => entry.tag && !Number.isNaN(entry.q))
      .sort((a, b) => b.q - a.q);

    for (const { tag } of ranked) {
      const hit = normalize(tag);
      if (hit) return hit;
    }
  }

  return DEFAULT_LOCALE;
}

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const segment = pathname.split("/")[1] ?? "";
  if ((LOCALES as readonly string[]).includes(segment)) {
    // Already on a localized URL - remember the choice for the next visit.
    const res = NextResponse.next();
    if (req.cookies.get(COOKIE)?.value !== segment) {
      res.cookies.set(COOKIE, segment, { maxAge: ONE_YEAR, sameSite: "lax", path: "/" });
    }
    return res;
  }

  const locale = detect(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(url);
  res.cookies.set(COOKIE, locale, { maxAge: ONE_YEAR, sameSite: "lax", path: "/" });
  return res;
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
