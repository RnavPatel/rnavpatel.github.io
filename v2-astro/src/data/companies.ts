/* ============================================================
   COMPANY LINKS  —  src/data/companies.ts
   ============================================================

   One line per company = two private portfolio links:
     aarnavdesigns.com/<slug>        → use on resumes + application forms
     aarnavdesigns.com/<slug>-team   → use in outreach messages to that company

   Both show the normal homepage. Google Analytics records the URL, so
   portfolio views are counted per company and per channel.
   These pages are hidden from Google search (noindex + canonical to "/").

   HOW TO ADD A COMPANY:
     1. Add { slug: "company-name" } below (lowercase, dashes, no spaces)
     2. Commit + push to the v2 branch. The site redeploys in ~2 minutes.
     Second role at the same company? Add "company-2".

   Don't use "about" or "work" as slugs (those are real pages).
   ============================================================ */

export interface CompanyLink {
  slug: string;
}

export const companies: CompanyLink[] = [
  // High alert / high priority
  { slug: "nex" },
  { slug: "ixl" },
  { slug: "khan-academy" },
  { slug: "nyt-games" },
  { slug: "roblox" },
  { slug: "duolingo" },

  // Targets
  { slug: "discord" },
  { slug: "twitch" },
  { slug: "kick" },
  { slug: "whatnot" },
  { slug: "board" },
  { slug: "subject" },
  { slug: "discovery-education" },
  { slug: "college-board" },
  { slug: "phantom" },
  { slug: "netflix" },
  { slug: "hulu" },
  { slug: "hbo" },
  { slug: "nbcuniversal" },

  // Applications
  { slug: "anduril" },
  { slug: "neuralink" },
  { slug: "doordash" },
  { slug: "epsilon" },
  { slug: "tiktok" },
];

const RESERVED = new Set(["about", "work", "404"]);

/** Every private homepage path, e.g. ["ixl", "ixl-team", ...] */
export const companyPaths: string[] = companies
  .filter((c) => !RESERVED.has(c.slug))
  .flatMap((c) => [c.slug, `${c.slug}-team`]);
