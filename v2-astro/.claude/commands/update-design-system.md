---
description: Sync recent site changes into the design system, then consolidate and remove unused tokens and classes
argument-hint: "[optional focus, e.g. nav, tokens, typography, BSP pages]"
---

# Update the design system

Goal: keep `/designsystem` and `docs/design-system-cleanup.md` accurate, then **consolidate**:
merge duplicates and delete tokens, classes and formats nothing uses anymore.

Focus for this run (empty means everything changed since the last sync): $ARGUMENTS

## Sources of truth (read before changing anything)

- `docs/design-system-cleanup.md`: the **Design tenets** override everything else. Four type
  sizes, a small set of named spacings, and only two accent colors (problem red and solution
  green). It also holds the checklists, the inline style log and the **Sync log**.
- `src/pages/designsystem.astro`: the visual inventory. `TOKEN_NOTES` sets token status and
  notes, and each `<DSEntry>` has a status, a `defined=` location, a note and a live specimen.
  Specimens are **static copies** of real styles (e.g. `.ds-nav-*`), so they drift. Check them.
- `src/components/designsystem/audit.ts`: counts usages at build time. Tooling only, not part
  of the system.
- Where the system itself lives: `src/styles/tokens.css`, `src/styles/typography.css`,
  `src/layouts/ProjectLayout.astro` (the `.p-*` blocks), and components in `src/components/`.

## Steps

1. **Find what changed.** Take the base commit from the last row of the Sync log, then run
   `git log --oneline <base>..HEAD`, `git diff <base> --stat` and `git status`. Uncommitted
   work counts too. Read the diffs of the files that touch the system: tokens, typography,
   layouts, components, and any page whose classes or inline styles changed.

2. **Sync the inventory.** For each change, update `designsystem.astro` to match the real code:
   - entry notes (sizes, colors, states, breakpoints) and `defined=` locations
   - specimens and their `.ds-*` copy styles
   - `TOKEN_NOTES` statuses and notes
   - add entries for new tokens, classes or components; remove entries for deleted ones

   Also update the matching section in `docs/design-system-cleanup.md`: tick finished checklist
   items, rewrite stale descriptions, and add new inline styles to the Inline style log.
   If a component's header comment (e.g. Nav.astro's "HOW TO EDIT") no longer matches its
   code, fix the comment too.

3. **Audit usage.** Run the commands in the doc (the unused-token loop, the `.p-*` class count,
   the inline style tally and the Phase 3 legacy grep). Then sort the results:
   - **0 uses** (excluding the design system page and its tooling): delete candidate
   - **1 use**: one-off. Fold it into an existing token or class, or mark it `oneoff`.
   - **The same inline style 3 or more times**: promote it to a class, or change the default
     of the class it overrides
   - **Breaks a tenet** (a fifth type size, a stray spacing value, a third accent color): map
     it onto the system
   - **Off the grid**: in the preview, measure left and right edges at 1440, 900 and 375px
     (nav text, intro text, card images, project blocks). Each one should equal
     `--grid-inset`. See "The grid: one content edge" in the doc: align the visible content,
     and let invisible hover-pill padding hang into the margin

4. **Consolidate.** Make the changes that are safe:
   - Delete anything with 0 uses: the token or rule, its `TOKEN_NOTES` line and its DSEntry.
   - Repoint aliases (e.g. `--text-sm` → `--text-small`) wherever the swap is pixel-identical,
     then delete the alias.
   - **Ask first** before anything that changes how a live page looks, rewrites a legacy page
     (marvel, nirvananoir, podpocalypse, stream-predicts), or deletes a whole page. Legacy and v2
     coexist until those pages convert, so never delete something a legacy page still uses.

5. **Verify.** Start the `v2-astro` preview. Load `/designsystem` and check that it renders, the
   counts updated and the console is clean. Load every page you touched in step 4 and compare
   it to how it looked before. Re-run the legacy grep.

6. **Log it.** Append a row to the Sync log (date, current HEAD short hash with "+ uncommitted"
   if the tree is dirty, and a one-line summary), and set "Last updated". Don't commit unless
   asked.

## Report back

- **Synced:** what changed in the inventory and the doc
- **Deleted or merged:** each token or class, with its old use count
- **Waiting on you:** anything held for approval in step 4, and the next items on the Phase 3
  checklist
