import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteDir = path.join(root, "site");
const docsDir = path.join(root, "docs");
const tracker = require("../site/assets/tracker-core.js");

const chapterFiles = [
  "01-start-here",
  "02-permits-and-local-rules",
  "03-menu-and-ai",
  "04-prep-schedules",
  "05-social-posts",
  "06-launch-checklist",
];

const printables = [
  "permit-tracker",
  "prep-sheet",
  "launch-checklist",
  "menu-board-worksheet",
  "social-planner",
];

function read(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

function walk(dir, extension) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walk(full, extension));
    } else if (full.endsWith(extension)) {
      results.push(full);
    }
  }
  return results;
}

test("required project files exist", () => {
  for (const chapter of chapterFiles) {
    assert.ok(existsSync(path.join(docsDir, `${chapter}.md`)), `missing docs/${chapter}.md`);
    assert.ok(
      existsSync(path.join(siteDir, "chapters", `${chapter}.html`)),
      `missing site/chapters/${chapter}.html`,
    );
  }
  for (const printable of printables) {
    assert.ok(
      existsSync(path.join(siteDir, "printables", `${printable}.html`)),
      `missing site/printables/${printable}.html`,
    );
  }
  for (const asset of ["styles.css", "app.js", "tracker-core.js", "permit-tracker.js"]) {
    assert.ok(existsSync(path.join(siteDir, "assets", asset)), `missing site/assets/${asset}`);
  }
  for (const file of ["site/index.html", "README.md", "LICENSE", "package.json"]) {
    assert.ok(existsSync(path.join(root, file)), `missing ${file}`);
  }
});

test("license and README credit Asdale Dynamics, LLC correctly", () => {
  const license = read("LICENSE");
  assert.ok(license.includes("MIT License"));
  assert.ok(license.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
  const readme = read("README.md");
  assert.ok(readme.includes("Asdale Dynamics, LLC"));
  assert.ok(readme.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
  assert.ok(readme.includes("npm test"));
  assert.ok(readme.includes("npm run serve"));
});

test("all relative links in site HTML resolve to real files and fragments", () => {
  const htmlFiles = walk(siteDir, ".html");
  assert.ok(htmlFiles.length >= 12);
  const idCache = new Map();

  function idsFor(file) {
    if (!idCache.has(file)) {
      const ids = new Set();
      const html = readFileSync(file, "utf8");
      for (const match of html.matchAll(/\sid="([^"]+)"/g)) ids.add(match[1]);
      idCache.set(file, ids);
    }
    return idCache.get(file);
  }

  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    const matches = html.matchAll(/\s(?:href|src)="([^"]+)"/g);
    for (const match of matches) {
      const raw = match[1];
      if (/^(?:https?:|mailto:|tel:|data:)/.test(raw)) continue;
      if (raw === "#") continue;
      const [target, hash] = raw.split("#");
      const resolved = target ? path.resolve(path.dirname(file), target) : file;
      assert.ok(
        existsSync(resolved),
        `${path.relative(root, file)} links to missing file ${raw}`,
      );
      assert.ok(!target.endsWith(".md"), `${path.relative(root, file)} still links to Markdown: ${raw}`);
      if (hash && resolved.endsWith(".html")) {
        assert.ok(
          idsFor(resolved).has(hash),
          `${path.relative(root, file)} links to missing anchor #${hash} in ${path.relative(root, resolved)}`,
        );
      }
    }
  }
});

test("all relative links in Markdown chapters resolve", () => {
  for (const chapter of chapterFiles) {
    const file = path.join(docsDir, `${chapter}.md`);
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const raw = match[1];
      if (/^(?:https?:|mailto:|tel:)/.test(raw)) continue;
      const target = raw.split("#")[0];
      if (!target) continue;
      const resolved = path.resolve(path.dirname(file), target);
      assert.ok(existsSync(resolved), `docs/${chapter}.md links to missing ${raw}`);
    }
  }
});

test("site is offline-first with no external network references", () => {
  const files = [
    ...walk(siteDir, ".html"),
    ...walk(siteDir, ".js"),
    ...walk(siteDir, ".css"),
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const relative = path.relative(root, file);
    assert.ok(!/https?:\/\//.test(text), `${relative} contains an external URL`);
    assert.ok(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/.test(text), `${relative} performs a network call`);
    assert.ok(!/<script[^>]+src="\/\//.test(text), `${relative} loads a protocol-relative script`);
  }
});

test("chapter pages render headings, tables, prompts, and lists", () => {
  const permits = read("site/chapters/02-permits-and-local-rules.html");
  assert.ok(permits.includes("<h1>Permits and Local Rules Without the Panic</h1>"));
  assert.ok(permits.includes("<table>"));
  assert.ok(permits.includes('class="callout plain"'));
  assert.ok(permits.includes('href="../printables/permit-tracker.html"'));

  const menu = read("site/chapters/03-menu-and-ai.html");
  assert.ok(menu.includes('<pre class="prompt"><code>'));
  assert.ok(menu.includes("You are helping me write menu-board descriptions"));

  const launch = read("site/chapters/06-launch-checklist.html");
  assert.ok(launch.includes('<ul class="checklist">'));
  assert.ok(launch.includes("Phase 1: Three to four weeks before"));
  assert.ok(!/<p>&lt;/.test(launch), "Markdown should not be double-escaped as raw text");
});

test("permit tracker printable has the interactive table hooks", () => {
  const html = read("site/printables/permit-tracker.html");
  assert.ok(html.includes('id="permit-tracker"'));
  assert.ok(html.includes('id="tracker-body"'));
  assert.ok(html.includes("data-add-row"));
  assert.ok(html.includes("data-print"));
  assert.ok(html.includes("data-reset"));
  assert.ok(html.includes("tracker-core.js"));
  assert.ok(html.includes("permit-tracker.js"));
  assert.ok(html.includes("Overdue"));
  assert.ok(html.includes("Due soon"));
  assert.ok(html.includes("30 days"));

  const js = read("site/assets/permit-tracker.js");
  assert.ok(js.includes("solo-cart:permit-tracker:rows"));
  assert.ok(js.includes("status-overdue"));
  assert.ok(js.includes("status-soon"));
  assert.ok(js.includes("localStorage"));
});

test("worksheet printables contain their expected fields", () => {
  const prep = read("site/printables/prep-sheet.html");
  for (const marker of ['name="week-of"', 'name="item-1"', 'name="done-8"', 'name="day-mon"', 'name="day-sun"', 'name="shopping-list"', 'name="end-notes"']) {
    assert.ok(prep.includes(marker), `prep sheet missing ${marker}`);
  }

  const launch = read("site/printables/launch-checklist.html");
  assert.ok(launch.includes('id="launch-checklist"'));
  assert.ok(launch.includes('data-progress="#launch-checklist"'));
  assert.ok(launch.includes('contenteditable="true"'));
  const checkboxCount = (launch.match(/type="checkbox"/g) || []).length;
  assert.ok(checkboxCount >= 55, `expected at least 55 launch checkboxes, found ${checkboxCount}`);
  for (const phase of ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "The first week and after", "Your own additions"]) {
    assert.ok(launch.includes(phase), `launch checklist missing ${phase}`);
  }

  const menu = read("site/printables/menu-board-worksheet.html");
  for (const marker of ['name="dish1-name"', 'name="dish3-true"', 'name="required-statement"', 'name="edit-8"', 'name="board-main"', 'name="board-special"']) {
    assert.ok(menu.includes(marker), `menu worksheet missing ${marker}`);
  }

  const social = read("site/printables/social-planner.html");
  for (const marker of ['name="post-weekly"', 'name="post-today"', 'name="photo-notes"', 'name="responses"', 'name="check-alt"']) {
    assert.ok(social.includes(marker), `social planner missing ${marker}`);
  }
});

test("shared app script supports persistence, print, reset, and progress", () => {
  const js = read("site/assets/app.js");
  for (const marker of ["localStorage", "data-print", "data-reset", "data-progress", "contenteditable", "cartkit:add-row"]) {
    assert.ok(js.includes(marker), `app.js missing ${marker}`);
  }
});

test("tracker status logic classifies dates correctly", () => {
  assert.deepEqual(tracker.statusForDate("", "2026-04-10"), {
    key: "none",
    label: "No date",
    days: null,
  });
  assert.equal(tracker.statusForDate("2026-04-09", "2026-04-10").key, "overdue");
  assert.equal(tracker.statusForDate("2026-04-09", "2026-04-10").label, "Overdue");
  assert.equal(tracker.statusForDate("2026-04-09", "2026-04-10").days, -1);

  assert.equal(tracker.statusForDate("2026-04-10", "2026-04-10").key, "soon");
  assert.equal(tracker.statusForDate("2026-04-10", "2026-04-10").label, "Due soon");

  const thirtyDays = tracker.statusForDate("2026-05-10", "2026-04-10");
  assert.equal(thirtyDays.key, "soon");
  assert.equal(thirtyDays.days, 30);

  const thirtyOneDays = tracker.statusForDate("2026-05-11", "2026-04-10");
  assert.equal(thirtyOneDays.key, "ok");
  assert.equal(thirtyOneDays.label, "Okay");
  assert.equal(thirtyOneDays.days, 31);
});

test("tracker status logic handles invalid dates, leap years, and local Date input", () => {
  assert.equal(tracker.statusForDate("not-a-date", "2026-04-10").key, "invalid");
  assert.equal(tracker.statusForDate("2026-02-30", "2026-04-10").key, "invalid");
  assert.equal(tracker.statusForDate("2026-02-29", "2026-04-10").key, "invalid");
  assert.notEqual(tracker.parseIsoDate("2024-02-29"), null);
  assert.equal(tracker.parseIsoDate("2024-13-01"), null);

  const localToday = new Date(2026, 3, 10, 23, 59, 0);
  assert.equal(tracker.statusForDate("2026-04-10", localToday).key, "soon");
  assert.equal(tracker.statusForDate("2026-04-09", localToday).key, "overdue");
  assert.equal(tracker.statusForDate("2026-05-11", localToday).key, "ok");
});

test("tracker summary counts each status bucket", () => {
  const rows = [
    { recheckDate: "2026-04-09" },
    { recheckDate: "2026-04-10" },
    { recheckDate: "2026-05-20" },
    { recheckDate: "" },
    { recheckDate: "bad" },
  ];
  assert.deepEqual(tracker.summarize(rows, "2026-04-10"), {
    overdue: 1,
    soon: 1,
    ok: 1,
    none: 1,
    invalid: 1,
    total: 5,
  });
});
