# Solo Cart Playbook

A calm, offline beginner manual and printable toolkit for one-person food-truck and food-cart owners. It brings permits, menu descriptions, prep schedules, social posts, and launch checks into one folder, and it shows how to use AI as a drafting buddy without letting it invent ingredients, prices, allergens, or local rules.

Built and maintained by **Asdale Dynamics, LLC**.

> **Plain note:** This kit is general organizing and writing help. It is not legal, tax, insurance, financial, or food-safety advice. Rules differ by city, county, and state, and they change. Treat every requirement in the manual or worksheets as a question to confirm with the office that regulates it or a qualified professional.

## What is inside

- **Six plain-English manual chapters** in `docs/` (Markdown) and as browsable pages under `site/chapters/`.
- **A static, local-first website** in `site/` with no accounts, no analytics, and no third-party scripts.
- **Five printable worksheets** under `site/printables/`:
  - **Permit tracker** with a renewal/recheck date column and automatic `Overdue`, `Due soon`, `Okay`, and `No date` status badges.
  - **Weekly prep sheet** with a service header, item and par table, shopping list, day boxes, and end-of-shift notes.
  - **Calm launch checklist** with phased checkboxes, editable item text, and your own custom lines.
  - **Menu board worksheet** with three fact cards, an editing checklist, and a layout grid.
  - **Social planner** with a weekly posting table, photo/alt-text notes, and a response log.
- **Copy-ready AI prompts** boxed in by your own facts, plus explicit "never let AI decide this" guardrails.
- **A small zero-dependency build and test suite** so the site can be rebuilt and checked offline.

## Who it is for

Solo first-year or pre-launch cart and truck owners who handle the cooking, serving, permits, posting, and bookkeeping themselves, often alongside a job or family. No staff, no consultant, no back office required.

## Quick start

Everything works offline from local files. Node.js 18 or newer is only needed for the optional build and test commands.

```bash
# 1. Open the site directly
#    Double-click site/index.html, or open it in your browser.

# 2. Or serve it locally on http://localhost:8080
npm run serve

# 3. Rebuild chapter pages from docs/*.md (optional; generated pages are committed)
npm run build

# 4. Run the build and automated checks
npm test
```

`npm run serve` uses Python's built-in static file server (`python3 -m http.server 8080 --directory site`). You can also open `site/index.html` directly without a server; all links are relative and the printables work from `file://`.

## The five printables

Open any printable in a browser, type into it if you like, and press its **Print this page** button. Print styles hide the site header, footer, and buttons so only the worksheet goes on paper.

| Printable | File | What it does |
| --- | --- | --- |
| Permit & Local-Rule Tracker | `site/printables/permit-tracker.html` | Log each agency, question, answer, who verified it, and the next recheck/renewal date. Status badges update automatically. Add and remove rows. |
| Weekly Prep Sheet | `site/printables/prep-sheet.html` | One page for the service picture, par counts, on-hand math, shopping list, a Monday-to-Sunday plan, and end-of-shift notes. |
| Calm Launch Checklist | `site/printables/launch-checklist.html` | Phased checklist from three to four weeks before opening through the first month. Click any line to edit it; add your own lines at the end. |
| Menu Board Worksheet | `site/printables/menu-board-worksheet.html` | Three dish fact cards, a required-statement box, the pre-print editing checklist, and a two-column board layout grid. |
| Weekly Social Planner | `site/printables/social-planner.html` | Post drafts for the weekly rhythm, a day-of post check, photo and alt-text notes, and a "what got responses" log. |

### How saving works

The permit tracker, launch checklist, and worksheets save answers in your browser's `localStorage` on the device where you opened the file. Nothing is uploaded and no data leaves the device.

- Saved answers are convenient, **not a backup**. Print a copy once a month or after any important change.
- Clearing your browser data, using a different browser, or moving to another computer will not bring saved answers along.
- Each page has a **Clear saved answers** button that removes only that page's saved entries.
- If storage is blocked (for example in a locked-down private window), the pages still work for the current visit; they just do not remember answers.

### Permit tracker status rules

The status badge is calculated from the recheck/renewal date using your computer's local calendar day:

| Condition | Badge |
| --- | --- |
| Date is before today | **Overdue** |
| Today through 30 days from today | **Due soon** |
| More than 30 days from today | **Okay** |
| Date is blank | **No date** |
| Date cannot be parsed | **Check date** |

The pure date logic lives in `site/assets/tracker-core.js` and is covered by unit tests.

## The one AI rule

**You supply the facts. AI supplies the wording. You approve the result.**

The prompts in Chapters 3 and 5 require the tool to use only the facts you paste, to leave missing details blank instead of guessing, and to respect a length limit. They never ask AI to decide:

- which permits or local rules apply,
- what allergens are in a recipe,
- whether a health, nutrition, or sourcing claim is allowed,
- required menu statements or consumer advisories,
- holding temperatures, cooling times, shelf life, or sanitizing steps.

Do not paste customer names, phone numbers, order histories, bank details, permit account numbers, or photos of official documents into a chat tool. Describe what you need instead.

## Project structure

```text
.
├── docs/                       # Markdown manual: six chapters, source of truth for chapter pages
├── scripts/
│   └── build.mjs               # Zero-dependency Markdown-to-HTML builder for site/chapters/
├── site/
│   ├── index.html              # Static home page linking every chapter and printable
│   ├── chapters/               # Generated chapter pages (rebuilt by npm run build)
│   ├── printables/             # Five interactive, print-ready worksheets
│   └── assets/
│       ├── styles.css          # Shared screen and print styles
│       ├── app.js              # LocalStorage persistence, print/reset buttons, progress count
│       ├── tracker-core.js     # Pure permit status date logic (shared with tests)
│       └── permit-tracker.js   # Tracker rows, add/remove, status badges, summary
├── test/
│   └── site.test.mjs           # Node test suite: files, links, offline rules, tracker logic
├── LICENSE                     # MIT license, Asdale Dynamics, LLC
├── STATUS.md                   # Current build status, verification results, and known gaps
├── package.json                # Build, test, and serve scripts; no runtime dependencies
└── idea.md                     # Original project brief
```

## Editing and rebuilding

- **Manual text:** edit `docs/*.md`, then run `npm run build` to regenerate `site/chapters/*.html`. Links written as `../site/printables/...` and sibling `.md` files are rewritten automatically for the site.
- **Printables:** each page under `site/printables/` is plain HTML with no build step. Shared behavior is in `site/assets/app.js`; tracker behavior is in `site/assets/permit-tracker.js`.
- **Styling:** one stylesheet, `site/assets/styles.css`, handles both screen layout and `@media print`.
- **No dependencies:** there is no `npm install` step and no network access needed.

## Verification

Run:

```bash
npm test
```

This rebuilds the chapter pages and runs `node --test`, which checks that:

- all expected chapters, printables, assets, README, and license exist;
- every relative link in the site HTML and the Markdown manual resolves to a real file;
- the site contains no external scripts, remote stylesheets, or network calls;
- the permit tracker status logic handles past, today, 30-day, 31-day, blank, and invalid dates correctly;
- the printables contain the expected structural elements (tracker table, launch checkboxes, prep fields, fact cards, social planner rows);
- the MIT license carries the exact `Copyright (c) 2026 Asdale Dynamics, LLC` line, and the README credits Asdale Dynamics, LLC.

## License

MIT Licensed. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

## Credit

Created and maintained by **Asdale Dynamics, LLC** (Indiana). Beginner-friendly AI education, books, guides, and practical local-first tools.
