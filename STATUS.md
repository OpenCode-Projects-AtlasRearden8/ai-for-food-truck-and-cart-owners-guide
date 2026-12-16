# STATUS

Last updated: 2026-12-16

## What was built

The Solo Cart Playbook is complete against its original goal: a calm, offline beginner manual and printable toolkit for one-person food-truck and cart owners.

- **Manual (six chapters):** `docs/01-start-here.md` through `docs/06-launch-checklist.md`, covering the weekly rhythm, permits and local-rule verification, AI-assisted menu descriptions, prep schedules and par counts, social posts, and a phased launch checklist. All chapters use warm plain English and explicitly avoid legal, tax, insurance, and food-safety advice.
- **Static website:** `site/index.html` plus generated chapter pages under `site/chapters/` and five printables under `site/printables/`. It is fully local-first with no accounts, no analytics, no external scripts, and no network calls.
- **Five printables:**
  - `site/printables/permit-tracker.html` — local-first permit and local-rule tracker with add/remove rows, saved answers, summary counts, and automatic `Overdue`, `Due soon`, `Okay`, `No date`, and `Check date` badges.
  - `site/printables/prep-sheet.html` — weekly prep sheet with service header, eight-row par/on-hand table, shopping list, day boxes, and end-of-shift notes.
  - `site/printables/launch-checklist.html` — phased launch checklist (57 checkboxes including five custom lines) with editable item text, saved progress, and a live count.
  - `site/printables/menu-board-worksheet.html` — three dish fact cards, required-statement box, editing checklist, and board layout grid.
  - `site/printables/social-planner.html` — weekly post table, day-of post check, photo/alt-text notes, and response log.
- **Assets and behavior:** `site/assets/styles.css` (screen and print styles), `site/assets/app.js` (localStorage persistence, print/reset buttons, checklist progress), `site/assets/tracker-core.js` (pure date-status logic), and `site/assets/permit-tracker.js` (tracker rows and badges).
- **Build and tests:** `scripts/build.mjs` regenerates chapter HTML from Markdown with link rewriting and no dependencies. `test/site.test.mjs` covers files, links and anchors, offline rules, printable structure, license/README credit, and tracker date logic.
- **Docs:** `README.md` with quick start, printable guide, saving rules, status rules, AI guardrails, structure, verification, license, and Asdale Dynamics, LLC credit. MIT `LICENSE` includes the exact line `Copyright (c) 2026 Asdale Dynamics, LLC`.

## How to run it

No install step and no dependencies are required.

```bash
# Open the static site directly
# Open site/index.html in a browser, or:
npm run serve
# -> http://localhost:8080

# Rebuild chapter pages from docs/*.md
npm run build

# Rebuild and run the automated tests
npm test
```

Requirements: a modern browser for the interactive worksheets; Node.js 18+ for build/tests; Python 3 for the optional `npm run serve`.

## Verification results

Run on 2026-12-16:

- `npm test` — **pass**, 12 tests passing, 0 failing. Build generated 6 chapter pages.
  - All expected docs, chapter pages, printables, assets, README, and LICENSE exist.
  - Every relative link and HTML anchor in the site resolves.
  - Every relative link in the Markdown manual resolves.
  - No external URLs or network-call APIs appear in site HTML, CSS, or JS.
  - Tracker status logic passes boundary checks: overdue, today, 30 days (Due soon), 31 days (Okay), blank, invalid dates, leap year, local `Date` input, and summary counts.
  - Printable fields, hooks, phase names, and checkbox count (57) are present.
  - MIT license and README carry the required Asdale Dynamics, LLC copyright and credit.
- `node --check` on all JS/MJS files — **pass**.
- Local server smoke check (`python3 -m http.server 8080 --directory site`) — **pass**; index, tracker, and chapter pages returned HTTP 200.
- Headless Chrome functional check — **pass**:
  - Permit tracker rendered three blank rows, calculated `Due soon`, `Okay`, and `Overdue` from entered dates, updated the summary, added a fourth row, saved to localStorage, and restored both the row and status after reload.
  - Launch checklist started at `0 of 57 checked`, moved to `1 of 57 checked` on toggle, saved the checkbox and edited item text, and restored both after reload.

## Known gaps

- Saved worksheet data uses browser `localStorage` only. It is per browser/device, not encrypted, not synced, and has no JSON/CSV export or import. Users should print or save a copy for real backup.
- There is no automated browser/DOM test in `npm test` (tests are static/unit-level); the interactive flows were verified once with headless Chrome. A future browser-test dependency would add weight to an otherwise zero-dependency project.
- The launch checklist is comprehensive and may print across more than one page depending on browser and paper size; it prints cleanly, but "one page" is not guaranteed.
- `site/chapters/*.html` are generated and committed. Editing `docs/*.md` requires re-running `npm run build` before committing.
- The permit tracker uses the computer's local calendar day, not a business timezone, and invalid dates show a defensive `Check date` badge beyond the four documented statuses.
- The kit deliberately does not provide jurisdiction-specific permit rules, legal advice, food-safety temperatures/times, or automatic posting/scheduling. Those remain with the owner, local offices, and qualified professionals.
- Accessibility uses semantic headings, labels, skip links, focus styles, and print styles, but no formal WCAG audit has been performed.
