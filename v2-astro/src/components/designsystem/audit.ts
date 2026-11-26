/**
 * audit.ts  —  src/components/designsystem/audit.ts
 * ============================================================
 * Build-time scanner behind /designsystem. It reads every source
 * file in src/ as raw text and counts where tokens, classes,
 * components and elements are used, so the usage numbers on the
 * design system page are never stale: edit a page, reload, and the
 * counts change.
 *
 * Tooling only — NOT part of the design system. The design system
 * page and this folder are excluded from every count.
 *
 * CMD+F GUIDE:
 *   "Sources"       → which files are scanned, comment stripping
 *   "Active pages"  → which pages are reachable from the homepage
 *   "Counting"      → tokenUses / classUses / componentUses / …
 *   "Tokens"        → parses tokens.css into name / value / comment
 * ============================================================
 */

/* =============================================
   Sources
============================================= */
const raw = import.meta.glob<string>(
  ["/src/**/*.astro", "/src/**/*.css", "/src/**/*.ts"],
  { query: "?raw", import: "default", eager: true },
);

const EXCLUDE = ["/src/pages/designsystem.astro", "/src/components/designsystem/"];

/** Drop HTML and CSS/JS block comments so commented-out code isn't counted. */
const stripComments = (s: string) =>
  s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "");

export interface SourceFile {
  path: string;      // "/src/pages/index.astro"
  short: string;     // "pages/index.astro"
  src: string;       // comments stripped
  raw: string;
  isPage: boolean;
  route?: string;
}

const routeOf = (path: string) =>
  path.replace(/^\/src\/pages/, "").replace(/\.astro$/, "").replace(/\/index$/, "") || "/";

export const files: SourceFile[] = Object.entries(raw)
  .filter(([p]) => !EXCLUDE.some((x) => p.startsWith(x)))
  .map(([path, text]) => {
    const isPage = path.startsWith("/src/pages/") && path.endsWith(".astro");
    return {
      path,
      short: path.replace(/^\/src\//, ""),
      src: stripComments(text),
      raw: text,
      isPage,
      route: isPage ? routeOf(path) : undefined,
    };
  })
  .sort((a, b) => a.short.localeCompare(b.short));

export const fileByShort = (short: string) => files.find((f) => f.short === short);

/* =============================================
   Active pages
   A page is ACTIVE if you can click to it from the homepage:
   follow every href (page markup, the nav, and projects.ts for
   pages that render the project list), starting at "/".
   Everything else still builds and is reachable by URL, but
   nobody lands on it.
============================================= */
const hrefsIn = (src: string) =>
  [...src.matchAll(/href\s*[=:]\s*["'](\/[^"'#?]*)["']/g)].map(
    (m) => m[1].replace(/\/$/, "") || "/",
  );

const navSrc = fileByShort("components/Nav.astro")?.src ?? "";
const projectsSrc = fileByShort("data/projects.ts")?.src ?? "";
const pageByRoute = new Map(files.filter((f) => f.isPage).map((f) => [f.route!, f]));

export const activeRoutes = new Set<string>();
{
  const queue = ["/"];
  while (queue.length) {
    const r = queue.shift()!;
    const page = pageByRoute.get(r);
    if (activeRoutes.has(r) || !page) continue;
    activeRoutes.add(r);
    let links = [...hrefsIn(page.src), ...hrefsIn(navSrc)];
    if (/data\/projects/.test(page.src)) links = links.concat(hrefsIn(projectsSrc));
    queue.push(...links);
  }
}

export interface PageInfo {
  route: string;
  short: string;
  active: boolean;
  layout: string;
  format: "v2" | "legacy" | "mixed" | "—";
  hero: boolean;
}

export const pages: PageInfo[] = files
  .filter((f) => f.isPage)
  .map((f) => {
    const v2 = /class="[^"]*\bp-beat\b/.test(f.src);
    const legacy = /class="[^"]*\b(p-detail|p-section-open)\b/.test(f.src);
    return {
      route: f.route!,
      short: f.short,
      active: activeRoutes.has(f.route!),
      layout: /ProjectLayout/.test(f.src) ? "ProjectLayout" : /BaseLayout/.test(f.src) ? "BaseLayout" : "—",
      format: v2 && legacy ? "mixed" : v2 ? "v2" : legacy ? "legacy" : "—",
      hero: /slot="hero"/.test(f.src),
    } satisfies PageInfo;
  })
  .sort((a, b) => Number(b.active) - Number(a.active) || a.route.localeCompare(b.route));

/* =============================================
   Counting
   Every helper returns Use[]: one row per file that uses the
   thing, most uses first. `active` is only meaningful on pages.
============================================= */
export interface Use {
  file: string;
  n: number;
  isPage: boolean;
  active: boolean;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function collect(count: (f: SourceFile) => number, only?: (f: SourceFile) => boolean): Use[] {
  return files
    .filter((f) => (only ? only(f) : true))
    .map((f) => ({
      file: f.short,
      n: count(f),
      isPage: f.isPage,
      active: f.isPage ? activeRoutes.has(f.route!) : true,
    }))
    .filter((u) => u.n > 0)
    .sort((a, b) => b.n - a.n || a.file.localeCompare(b.file));
}

/** var(--name) / var(--name, …) anywhere. */
export const tokenUses = (name: string) => {
  const re = new RegExp(`var\\(\\s*${esc(name)}\\s*[,)]`, "g");
  return collect((f) => (f.src.match(re) ?? []).length);
};

/** class="… name …" (and the static parts of class={`…`}) in .astro markup. */
export const classUses = (name: string) =>
  collect(
    (f) => {
      let n = 0;
      const attrs = [
        ...[...f.src.matchAll(/class="([^"]*)"/g)].map((m) => m[1]),
        ...[...f.src.matchAll(/class=\{`([^`]*)`\}/g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, " ")),
      ];
      for (const a of attrs) n += a.split(/\s+/).filter((c) => c === name).length;
      return n;
    },
    (f) => f.path.endsWith(".astro"),
  );

/** <Name …> */
export const componentUses = (name: string) => {
  const re = new RegExp(`<${name}[\\s/>]`, "g");
  return collect((f) => (f.src.match(re) ?? []).length);
};

/** <h2 …> etc., pages only. */
export const elementUses = (tag: string) => {
  const re = new RegExp(`<${tag}[\\s>]`, "g");
  return collect((f) => (f.src.match(re) ?? []).length, (f) => f.isPage);
};

/** Any regex. */
export const patternUses = (re: RegExp, only?: (f: SourceFile) => boolean) =>
  collect((f) => (f.src.match(new RegExp(re.source, "g")) ?? []).length, only);

export const total = (uses: Use[]) => uses.reduce((s, u) => s + u.n, 0);

/* =============================================
   Tokens
   Parses tokens.css (and the :root block in Nav.astro) into
   { name, value, comment, phone }. Line-based so the trailing
   "/* 27 / 22px *\/" comments survive.
============================================= */
export interface Token {
  name: string;
  value: string;
  comment: string;
  overrides: { bp: string; value: string }[];
  file: string;
}

function parseDecls(block: string) {
  const out: { name: string; value: string; comment: string }[] = [];
  let inComment = false;
  for (const line of block.split("\n")) {
    const t = line.trim();
    if (inComment) {
      if (t.includes("*/")) inComment = false;
      continue;
    }
    if (t.startsWith("/*") && !t.includes("*/")) {
      inComment = true;
      continue;
    }
    const m = t.match(/^(--[a-z0-9-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
    if (m) out.push({ name: m[1], value: m[2].trim(), comment: m[3] ?? "" });
  }
  return out;
}

function parseTokens(short: string): Token[] {
  const text = raw[`/src/${short}`] ?? "";
  const base = text.match(/:root\s*\{([\s\S]*?)\n\s*\}/);
  const tokens: Token[] = (base ? parseDecls(base[1]) : []).map((d) => ({
    ...d,
    overrides: [],
    file: short,
  }));
  for (const m of text.matchAll(/@media\s*\(max-width:\s*(\d+)px\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/g)) {
    for (const d of parseDecls(m[2])) {
      tokens.find((t) => t.name === d.name)?.overrides.push({ bp: `≤${m[1]}px`, value: d.value });
    }
  }
  return tokens;
}

export const tokens: Token[] = [
  ...parseTokens("styles/tokens.css"),
  ...parseTokens("components/Nav.astro"),
];

export const tokenGroup = (prefix: RegExp) => tokens.filter((t) => prefix.test(t.name));

/** var(--x) referenced somewhere but never defined (and not set from JS). */
const JS_SET = new Set(["--jump-y", "--jump-s", "--jump-lift", "--label-w", "--reveal", "--tint", "--chip-fg", "--chip-bg", "--tint-alpha"]);
export const undefinedVars = (() => {
  const defined = new Set(
    files.flatMap((f) => [...f.src.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])),
  );
  const used = new Set(files.flatMap((f) => [...f.src.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1])));
  return [...used]
    .filter((v) => !defined.has(v) && !JS_SET.has(v))
    .map((v) => ({ name: v, uses: tokenUses(v) }));
})();

/** Classes defined in the GLOBAL stylesheets that no markup uses. */
const GLOBAL_STYLE_FILES = [
  "styles/typography.css",
  "styles/global.css",
  "layouts/ProjectLayout.astro",
  "layouts/BaseLayout.astro",
];
const JS_TOGGLED = new Set(["is-open", "is-active"]);
export const unusedGlobalClasses = GLOBAL_STYLE_FILES.flatMap((short) => {
  const f = fileByShort(short);
  if (!f) return [];
  const css = short.endsWith(".css")
    ? f.src
    : [...f.src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const names = [...new Set([...css.matchAll(/\.([a-z][a-z0-9-]+)/g)].map((m) => m[1]))];
  return names
    .filter((c) => !JS_TOGGLED.has(c) && classUses(c).length === 0)
    .map((c) => ({ name: c, file: short }));
});

/** Inline style="…" on pages, grouped by value. */
export const inlineStyles = (() => {
  const map = new Map<string, Use[]>();
  for (const f of files.filter((x) => x.isPage)) {
    for (const m of f.src.matchAll(/style="([^"]+)"/g)) {
      const key = m[1].trim();
      const list = map.get(key) ?? [];
      const row = list.find((u) => u.file === f.short);
      if (row) row.n++;
      else list.push({ file: f.short, n: 1, isPage: true, active: activeRoutes.has(f.route!) });
      map.set(key, list);
    }
  }
  return [...map.entries()]
    .map(([style, uses]) => ({ style, uses }))
    .sort((a, b) => total(b.uses) - total(a.uses));
})();

/** Raw hex / rgb() colors written outside tokens.css (should be tokens). */
export const hardcodedColors = (() => {
  const out: { value: string; uses: Use[] }[] = [];
  for (const f of files.filter((x) => x.short !== "styles/tokens.css" && !x.short.endsWith(".ts"))) {
    const css = f.short.endsWith(".css")
      ? f.src
      : [...f.src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
    for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b/g)) {
      const value = m[0].replace(/\s+/g, " ");
      let row = out.find((r) => r.value === value);
      if (!row) out.push((row = { value, uses: [] }));
      const u = row.uses.find((x) => x.file === f.short);
      if (u) u.n++;
      else row.uses.push({ file: f.short, n: 1, isPage: f.isPage, active: f.isPage ? activeRoutes.has(f.route!) : true });
    }
  }
  return out.sort((a, b) => total(b.uses) - total(a.uses));
})();

/** Spring presets, read from springs.ts as text (it touches `window`, so it can't be imported at build). */
export const springPresets = [
  ...(raw["/src/motion/springs.ts"] ?? "").matchAll(
    /^\s*(\w+):\s*\{\s*stiffness:\s*(\d+),\s*damping:\s*(\d+),\s*mass:\s*([\d.]+)\s*\},?\s*\/\/\s*(.*)$/gm,
  ),
].map((m) => ({ name: m[1], stiffness: +m[2], damping: +m[3], mass: +m[4], note: m[5] }));

/* =============================================
   Display helpers
============================================= */
/** "pages/work/best-summer-programs/competitions.astro" → "bsp/competitions" */
export const fileLabel = (f: string) =>
  f
    .replace(/^pages\//, "")
    .replace(/\.astro$/, "")
    .replace(/^work\/best-summer-programs\/?/, "bsp/")
    .replace(/^work\//, "")
    .replace(/^(components|layouts|styles)\//, "")
    .replace(/\/index$/, "")
    .replace(/^bsp\/$/, "bsp (hub)")
    .replace(/^index$/, "home");

/** Wrap bare --token names in <code> (Host Grotesk renders "--" as a dash). */
export const codeTokens = (html: string) =>
  html
    .split(/(<code>[\s\S]*?<\/code>)/)
    .map((part) => (part.startsWith("<code>") ? part : part.replace(/(^|[^\w-])(--[a-z][a-z0-9-]*)/g, "$1<code>$2</code>")))
    .join("");
