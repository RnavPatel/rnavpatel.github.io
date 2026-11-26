# Design System Cleanup Plan

A running checklist for the consolidation pass. Nothing here gets deleted while
any page still depends on it.

**Visual inventory:** `/designsystem` (`src/pages/designsystem.astro`) renders every
token, text style, component and layout block with live usage counts (scanned at
build by `src/components/designsystem/audit.ts`). Statuses (system / planned delete /
one-off / unused / issue) are set there; keep them in sync with this doc.

---

## Design tenets (2026-11-16, these override everything below)

**Goal:** replace *both* existing systems (legacy and v2) with one clear system
that's easy to call and scales as more case studies get built. Neither current
system is good enough: one has too many variables, and the other isn't useful enough
in practice. Treat the plan below as background. Where it conflicts with these
tenets, the tenets win.

1. **Four type sizes: heading, subheading, body, caption.** That's enough for the
   whole site. A fifth size needs a real, stated reason. (This replaces the v2
   heading/body/small/label scale. `--text-lg` and the other legacy sizes either
   map onto these four or go away.)
2. **Clearly defined spacing and margins.** The current scale (`--space-1…24`
   with skipped numbers) is confusing, and spacing values are used inconsistently
   across the site. The mistake was starting with too many spacing amounts. Start
   from a **small** set with names that make sense on their own, and add a step
   only when it's needed.
3. **Two text accent colors: "solution green" and "problem red".** The `.text-sup`
   and `.tint-*` colors got out of hand. Cut the other tints (context, scope, bsp,
   gray, and so on). `.text-sup` was removed 2026-11-18 (eyebrows are `.p-beat-eyebrow` now).

Apply these to any new type, spacing or color decision: audit against them before
adding a token or class.

### Prototype: `.p-beat` (2026-11-16)

The single text block. As of 2026-11-18 it has replaced every `.text-heading`
statement and `.text-sup` eyebrow (both deleted) on navigation-redesign,
competitionsv2, ui-illustrations and the BSP hub. `.p-detail` is next. The CSS
and usage comment live in `ProjectLayout.astro` ("BEAT").

```html
<div class="p-beat">
  <p class="p-beat-eyebrow tint-problem">Problem</p>
  <h2 class="p-beat-heading">Statement…</h2>
  <div class="p-beat-body"><p>Body…</p></div>
</div>
```

- Stacks eyebrow → heading → body at every screen size (8px, then 24px gaps).
  The two-column version was tried and dropped.
- Eyebrow is a pill (typography.css "Eyebrow pill"). Gray by default; color it with a
  tint class (`tint-problem`, `tint-goal`…) or `style="--tint: …"`.
  Heading `--text-heading` semibold, body `--text-body`.
- Accent color: `.text-problem` / `.text-solution` (typography.css), plain color, no pill.
- Open question: should the heading be "subheading" in the new 4-size scale?
  (Done: the pill rule now lives on `.p-beat-eyebrow` alone.)

**Scope note:** the v2 format may stay limited to the **Best Summer Programs (BSP)
pages** for a while. Older case studies might not get new copy for some time. Plan
for **both systems (legacy + v2) to coexist**. Cleanup happens in two stages:
1. Consolidate what's **v2-only** as soon as all BSP pages are converted
   (new classes become the norm, and inline experiments get promoted to classes).
2. Delete **legacy-only** rules only once no page uses them.

Last updated: 2026-11-26

---

## Sync log

`/update-design-system` reads the **last row** to find what changed since the previous
sync (`git diff <commit>` plus uncommitted work), then appends a row. Newest last.

| Date | Base commit | What was synced / cleaned up |
|---|---|---|
| 2026-11-26 | 5ca8cd5 (+ uncommitted) | Nav: breadcrumb replaces "Back to:", name is the first crumb (no special style), links rest at `--color-text-muted`, nav type `--text-heading`, Design System link commented out. Updated /designsystem entries, specimens and token notes. |
| 2026-11-26 | 5ca8cd5 (+ uncommitted) | Grid: added "The grid: one content edge". Nav text now on `--grid-inset` (`--nav-link-pad-x` hangs into the margin). Fixed the `--col-unit` gap count (desktop cards were 2.5px in); removed the tablet `--col-unit` and card-height copies. |

---

## Status

- [x] **Phase 1: Add the new system without breaking anything** (done 2026-10-11)
- [ ] **Phase 2: Rewrite the case studies in the v2 format** (in progress, see the tracker below)
- [ ] **Phase 3: Consolidate and delete** (blocked on Phase 2)

---

## How to write pages now (Phase 2 conventions)

Reference page: `src/pages/work/best-summer-programs/competitionsv2.astro`

```html
<div class="p-beat">
  <p class="p-beat-eyebrow tint-problem">Problem</p>
  <h2 class="p-beat-heading">…statement…</h2>
  <div class="p-beat-body"><p>Supporting copy…</p></div>
</div>
```

- Statement lines: `.p-beat-heading`. **Don't** set `font-size` inline.
- Eyebrow: one `.p-beat-eyebrow` per beat.
- Supporting copy: `<p>` inside `.p-beat-body`.
- Bold inside copy: `<strong>`, not `<span style="font-weight: bold">`.
- Inline styles for quick experiments are fine. They get counted in the
  **Inline style log** below, and repeated ones get promoted to classes.

**Layout (8-col grid, 2026-10-27).** Pages never set widths; `ProjectLayout.astro`
places every block by zone:
- Hero: `<img slot="hero" …>` (or `<video slot="hero">`). Full 8 cols. Top-most image only.
- Media: `.p-media`, `.p-media-2col`, `.p-media-3col`. Cols 2–7.
- Card galleries: `<CardGallery>` (same component as the homepage). Full 8 cols, homepage edges.
- Everything else (title, `slot="meta"` row, statements, copy, dividers): cols 3–6.
- Wrapping blocks in an extra div? Add `class="p-flow"` so its children keep their zones.
- Not yet on the hero slot: marvel, nirvananoir, podpocalypse, stream-predicts
  (their first image still renders at 6 cols).

---

## The type scale (target end state)

Four sizes. Defined in `src/styles/tokens.css`.

| Token | Desktop / phone | Role |
|---|---|---|
| `--text-heading` | 27 / 22px | statement lines, h1 |
| `--text-body` | 18 / 16px | paragraphs, intro, About modal, eyebrows (`.text-sup`) |
| `--text-small` | 15 / 14px | UI: nav, cards, status chips, captions |
| `--text-label` | 12 / 12px | `.label`, tags, TOC, "Not my work" pill |

Weights: 400 / 500 / 600. Line-heights: `--leading-tight` (1.2, headings) and
`--leading-normal` (1.4, everything else).

Root font size: the browser default, so `1rem` = 16px everywhere (px = rem × 16).
The old 75% root (12px desktop) was removed on 2026-11-16 and every rem token was
rescaled to keep the same pixels. Phone values (type, spacing, page padding) are
restated in the `@media (max-width: 600px)` block, which sits last in tokens.css.

---

## The grid: one content edge (2026-11-26)

Every page shares **one left and one right content edge**: `--grid-inset` from the
viewport (`--page-padding-x` + `--gap-grid`; 65px desktop, 17px tablet, 21px phone).
These line up on it, at every breakpoint:

- nav **text** (the name, and About's last letter on the right)
- homepage intro text
- card **images** (the first and last image in each full row)
- project page blocks: hero, full-width galleries, and every 8/6-col line

**Rule: align the visible thing, not its padding.** Hover pills (nav links, cards) are
invisible at rest, so their padding **hangs into the margin**: the container subtracts
the padding so the content lands on the edge. Nav: bar padding =
`--grid-inset − --nav-link-pad-x`. Cards: `CardGallery` bleeds out by `--gap-grid`.
Pills that are always visible (`.p-beat-eyebrow`, status chips) keep their **box** on the edge.

Fixed 2026-11-26:
- Nav link text sat `--space-3` (9px) inside the edge because of the link padding.
- `--col-unit` subtracted 3 gaps for 3 columns, so desktop rows came up 5px short and
  centered 2.5px in from the edge. It's now `(100% − (cols − 1) × gap) / cols`, used for
  card widths and image heights at every breakpoint (dropped the tablet copies).

To check: measure the left and right edges of the items above at 1440, 900 and 375px.
They should all match `--grid-inset`.

---

## Phase 2 tracker: case studies to rewrite

Each of these still uses legacy `h1`–`h4`, `.p-section-open` and/or old tokens.

**BSP pages (first priority):**
- [x] best-summer-programs/competitionsv2 (reference page)
- [ ] best-summer-programs/competitions (old version; delete once v2 replaces it?)
- [~] best-summer-programs/index (hub page). Uses `.p-beat`.
- [ ] best-summer-programs/compare-bookmarks
- [ ] best-summer-programs/navigation-redesign
- [~] best-summer-programs/ui-illustrations. Uses `.p-beat`.

**Other case studies (may stay legacy for a long time):**
- [ ] marvel
- [ ] nirvananoir
- [ ] podpocalypse
- [ ] stream-predicts/index
- [ ] about.astro: still uses `.text-md` / `.text-sm` / `.link`. The nav opens the
      About **modal**, so check whether this page is still linked. If not, delete it.

Before starting Phase 3, confirm nothing old remains:

```bash
grep -rnE "<h[2-4]|p-section-open|text-(xs|sm|md|lg|xl|2xl)\b|font-size: ?[0-9]+px" src
```

---

## P-structures assessment (`.p-*` classes in ProjectLayout.astro)

**Goal:** decide, from actual usage, which layout classes to keep, merge, rename or
delete. **Promote** a pattern to a class when the same inline style shows up 3+ times.
**Delete** a class that only legacy pages use (once they're gone) or that nothing uses.

### Inventory (baseline 2026-10-11, counts = occurrences in `src/pages`)

| Class | Used by | v2 (BSP) uses it? | Verdict so far |
|---|---|---|---|
| `.p-media` | all 10 pages (82×) | yes | **keep**: core block |
| `.p-detail` | all 9 case studies (52×) | yes | **keep, rename** (`.p-text` / `.p-beat`), fix internal gap |
| `.p-header` | all 10 pages | yes | **keep** |
| `.p-divider` | 6 pages (18×) | yes (1×) | keep; 2 legacy pages override its `margin-top` inline |
| `.p-media-2col` | 6 pages (13×) | yes | keep |
| `.p-media-3col` | marvel, nirvananoir, podpocalypse | no | legacy-only for now; keep while those pages exist |
| `.p-section-open` | marvel, nirvananoir, podpocalypse (16×) | no | **legacy-only**. Delete when those pages convert. |
| `.p-meta-grid` | 5 pages (6×) | BSP hub only | keep; podpocalypse overrides its columns + margin inline |
| `.p-not-mine` | competitionsv2, ui-illustrations | yes | keep (v2 pattern) |
| `.p-card-grid` | — | — | **removed** 2026-11-18; hub uses `<CardGallery>` like the homepage |
| `.p-media-ph` | competitionsv2 (1×, draft) | yes (draft) | keep as draft helper; should hit 0 before publishing |
| `.p-wip` | **nothing** | — | **dead**. Delete candidate. |
| `.p-head`, `.p-hero`, `.p-meta-row` | layout internals only | — | keep (structural, not authoring classes). `.p-sidebar*` removed 2026-10-27 |

Also used on project pages: `.label` (75×), `.caption` (66×), `.p-beat` (+ `-eyebrow`, `-heading`, `-body`).

### Inline style log

Add a line every time an inline style is written on a project page. When a pattern
reaches 3+ occurrences, promote it to a class or change the default of the class it overrides.

| Pattern | Where | Count | What it suggests |
|---|---|---|---|
| `style="margin-top: 1rem"` on supporting `<p>` in `.p-detail` | competitionsv2 | 2 | `.p-detail` gap is too small. Change the default to `--space-4`. |
| `style="margin-bottom: var(--space-1)"` on `.p-media` | competitions, compare-bookmarks (2) | 3 | Media followed by tightly-coupled media. Consider a `.p-media--tight` variant, or a smaller default. **Hit 3, so promote.** |
| `style="margin-top: var(--space-4)"` on `.p-divider` | marvel, nirvananoir | 2 | Divider right after the header wants less space. Watch it. |
| `style="margin-top: 0"` on `.p-detail` inside `.p-meta-grid` | podpocalypse | 2 | Nested `.p-detail` shouldn't add top margin. Fix in CSS (`.p-meta-grid > .p-detail`). |
| `style="grid-template-columns:1fr 1fr; …"` on `.p-meta-grid` | podpocalypse | 1 | One-off. |
| `style="margin-top: var(--space-16)"` on `.p-section-open` | nirvananoir | 1 | One-off, legacy. |
| `<div style="margin-top: 3rem">` | BSP hub | 1 | One-off spacer. Check whether a block class should own it. |
| `style="text-align:center"` on `.label` | nirvananoir | 1 | One-off. |
| Statement colors: red / `rgb(0,168,0)` / `rgb(0,128,0)` | competitionsv2, ui-illustrations | 6 | **Promote:** add `--color-problem` / `--color-solution` tokens + classes. Unify the two greens. |
| Statement colors: `black`, `#ffaa00aa`, `#ce5bffaa` | BSP hub | 3 | Brand/highlight accents. Decide whether they're tokens. |
| `style="font-weight: bold"` | competitionsv2 | 1 | Use `<strong>`. |

To refresh this table:

```bash
grep -rhoE 'style="[^"]+"' src/pages/work | sort | uniq -c | sort -rn
```

```bash
for c in $(grep -oE "^\s*\.p-[a-z0-9-]+" src/layouts/ProjectLayout.astro | tr -d ' .' | sort -u); do echo "$c: $(grep -rlE "class=\"[^\"]*\b$c\b" src/pages | wc -l | tr -d ' ') files"; done
```

### Open questions
- Does the v2 format need `.p-media-3col`, or is 2-col + full-width enough?
- Should `.label` and `.caption` move into typography.css as part of the 4-size scale?
  They're type styles that currently live in the layout file.
- With `.p-beat-eyebrow`, is `.label` above a statement still needed in v2?
  It's only used in the page header ("Case Study 2").

---

## Phase 3: consolidation checklist

### Nav: `src/components/Nav.astro` (done 2026-11-18, breadcrumb 2026-11-26)
- [x] One file owns the bar, the breadcrumb, Work/About, the About modal
      and the nav's view-transition layer. Both layouts render `<Nav />` (no props).
- [x] Breadcrumb is automatic (replaced the "Back to:" link 2026-11-26):
      `Aarnav Patel / BSP Home Page / Competitions`. One crumb per URL level that
      is a page (skips `/work`); names come from each page's `export const navTitle`
      (fallback: slug title-cased; `TITLE_OVERRIDES` for unglobbed pages).
      Removed `backHref` / `backLabel` / `activePage` from every page and layout.
- [x] The name is just the first crumb: same loop, same `.nav-link` styles, same
      `aria-current` active rule. No `.nav-name` / `.nav-crumb--home` special case.
- [x] Every bar control is one `.nav-link`: `--text-heading` (`--text-small` ≤640px),
      weight 500, `--color-text-muted` at rest, primary on hover (+ `--color-surface`
      pill) and when active. The Design System link is commented out for now.
- [x] Deleted `--color-nav-bg/-border/-hover-bg`, the duplicated modal markup,
      script and styles in BaseLayout + ProjectLayout, and the nav rules in
      PageTransitions. Nav uses only `--text-heading`/`--text-small`, text colors and `--color-surface`.
- [x] Nav is an **in-flow sticky header** (`position: sticky`), one full-width bar
      on every page. It takes up its own space, so pages start below it with no
      offset math. Removed `flushTop` (homepage intro no longer sits level with
      the nav). `--page-padding-top` is now just the gap under the nav.
      `--nav-height` (Nav.astro) is the one nav value read elsewhere (ProjectTOC
      sticky top, `scroll-padding-top`, `main` min-height).

### Typography: `src/styles/typography.css`
- [ ] Replace the `h1`–`h6` size/weight rules with a reset
      (`font-size: inherit; font-weight: inherit`). Headings become semantic only,
      and classes drive the look.
- [ ] Delete `h2`, `h3`, `h4` rules.
- [ ] Delete the legacy utilities `.text-xl`, `.text-lg`, `.text-md`, `.text-sm`, `.text-xs`.
- [ ] Delete the unused color utilities `.text-primary`, `.text-secondary`, `.text-accent`.
      (Keep `.text-muted`, which AboutModal uses.)
- [ ] Add `strong, b { font-weight: var(--weight-semibold); }`.
- [ ] Keep: `p`, `.text-muted`, `a.link`.
- [x] Deleted `.text-heading` and `.text-sup` (2026-11-18), plus the
      `trimEyebrowWhitespace` build plugin that only served `.text-sup`.

### Tokens: `src/styles/tokens.css`
- [ ] Delete the LEGACY type block (`--text-xs/sm/md/lg/xl/2xl`). First rename
      every usage:
  - `--text-xs` → `--text-label` (ProjectLayout, ProjectTOC, ProjectCard)
  - `--text-sm` → `--text-small` (global.css, ProjectCard, StatusChip, ProjectLayout)
  - `--text-md` → `--text-body` (AboutModal)
- [ ] Delete `--weight-light` (300), `--weight-bold` (800), `--weight-extrabold` (1000).
  - Before that: `.label` in ProjectLayout uses `--weight-bold`, so switch it to `--weight-semibold`.
- [ ] Delete `--leading-loose`. `.about-bio` in AboutModal uses it, so switch to `--leading-normal`.
- [ ] Delete tokens that nothing uses (re-verify first):
      `--shadow-sm/md/lg`, `--color-text-inverse`, `--duration-page`,
      `--ease-in-out`, `--label-padding`.
- [ ] Re-run the unused-token check (counts `var(--x)` usages per token):

```bash
cd src && for v in $(grep -oE "^\s*--[a-z0-9-]+" styles/tokens.css | tr -d ' ' | sort -u); do echo "$(grep -rF -- "var($v)" . | wc -l | tr -d ' ') $v"; done | sort -n | head -30
```

### Layout blocks: `src/layouts/ProjectLayout.astro`
- [ ] **Rename `.p-detail`** to something like `.p-text` or `.p-beat`. In the v2 format it's
      the only text block type, so the "sub-point within a section" name no longer fits.
- [ ] **Delete `.p-section-open`**. competitionsv2 doesn't use it.
- [ ] **Fix the `.p-detail` internal gap.** It's `--space-2` (6px), but the supporting paragraphs
      get `style="margin-top: 1rem"` inline in competitionsv2. Change the gap to
      `--space-4` and remove the inline margins.
- [ ] Update the header comment block (TYPOGRAPHY / LAYOUT BLOCKS) to describe
      the v2 conventions instead of "plain `<h1> <h2> <h3> <p>`".
- [ ] Delete `.p-wip` (no pages use it). Keep `.p-media-ph` as a draft helper.
- [ ] Act on every pattern in the inline style log that reached 3+ occurrences.

### Markup cleanup
- [ ] Header statement in each case study: `<h2 class="p-beat-heading">` →
      `<h1 class="p-beat-heading">` (one real h1 per page). Do this after the heading
      reset above, so the h1 doesn't pick up legacy heading styles.
- [ ] Remove any remaining inline `style=` (font-size, font-weight, margin-top, colors).
- [ ] Colored statement spans (`style="color: red"`, `rgb(0, 168, 0)`): if these
      stay in the design, turn them into tokens + classes (e.g. `--color-problem`,
      `--color-solution`).
- [x] competitionsv2: the Solution section's second `<p>` is missing its closing `</p>`. (Fixed in the p-beat move.)
- [ ] competitionsv2: `<hr class="p-divider"></hr>`. `<hr>` is a void element, so drop the `</hr>`.

---

## Phase 1 changelog (already done, 2026-10-11)

- Added `--text-heading/body/small/label` plus phone values at 600px.
- Pointed `--text-xs/sm/md` at the new sizes. `lg/xl/2xl` were left as legacy.
- Removed the 768px font-size override. It caused 9px tags and 10.5px UI text on
  tablets, because `1rem` was still 12px there.
- `--text-md` no longer shrinks via `2vw`, so body text no longer drops below caption size on tablets.
- `--leading-tight` changed from 1.1 to 1.2 for `.text-heading`.
- Added `.text-heading`. `.text-sup` now uses `--text-body` instead of `0.5em`.
- `--text-small` now exists. It was referenced in 3 places but never defined.
- Removed the broken `border-radius: var(--)` from `.label` in ProjectLayout.
- competitionsv2: 10 inline 36px styles → `.text-heading`, and removed a stray `</strong>`.

---

## Found along the way

Add things here while writing case studies (an inline style worth turning into a class,
a size that feels off, etc.).

- `--text-lg` (fluid 15→24px) isn't in the rename list but is used by ProjectCard (2×) and
  the index `.intro`. Either promote it to a 5th v2 size or fold those uses into the scale.
- The spacing scale is now irregular in px (desktop 3/6/9/12/18/24/36…, phone 4/8/12/16…)
  because the 12px root was dropped without changing any pixels. Consider a cleaner scale.
