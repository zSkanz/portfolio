/** Single source of truth for identity, links and anything SEO reads. */

export const SITE = {
  name: "Skanz",
  handle: "zSkanz",
  title: "Skanz | Full-Stack Roblox Developer",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.zskanz.com",
  email: "skanzrbx@gmail.com",
  discord: "skanz_",
  /** Career start, used to derive the "years of experience" stat. */
  careerStart: "2019-01-01",
  links: {
    github: "https://github.com/zSkanz",
    discord: "https://discord.com/users/skanz_",
    roblox: "https://www.roblox.com/users/6193518594/profile",
    robloxGroup: "https://www.roblox.com/groups/42061367",
  },
  /** Drop a PDF at public/skanz-resume.pdf to light up the resume button. */
  resume: "/skanz-resume.pdf",
} as const;

export function yearsOfExperience(now: Date = new Date()): number {
  const start = new Date(SITE.careerStart);
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
}
