import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(root, "docs");
const outDir = path.join(root, "site", "chapters");

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rewriteHref(href) {
  const [target, hash = ""] = href.split("#");
  let next = target;
  if (next.startsWith("../site/")) {
    next = "../" + next.slice("../site/".length);
  }
  if (next.endsWith(".md")) {
    next = next.slice(0, -3) + ".html";
  }
  return hash ? `${next}#${hash}` : next;
}

function renderInline(text) {
  const codes = [];
  let value = text.replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000CODE${codes.length}\u0000`;
    codes.push(code);
    return token;
  });

  value = escapeHtml(value);

  value = value.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const safeHref = rewriteHref(href);
    return `<a href="${safeHref}">${label}</a>`;
  });

  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  value = value.replace(/\u0000CODE(\d+)\u0000/g, (_, index) => {
    return `<code>${escapeHtml(codes[Number(index)])}</code>`;
  });

  return value;
}

function isBlockStart(lines, index) {
  const line = lines[index];
  return (
    line.startsWith("```") ||
    /^#{1,3}\s/.test(line) ||
    line.startsWith(">") ||
    /^[-*]\s/.test(line) ||
    /^\d+\.\s/.test(line) ||
    line.startsWith("|")
  );
}

function renderTable(lines, start) {
  const header = splitRow(lines[start]);
  const rows = [];
  let index = start + 2;
  while (index < lines.length && lines[index].startsWith("|")) {
    rows.push(splitRow(lines[index]));
    index += 1;
  }
  const headCells = header.map((cell) => `<th>${renderInline(cell)}</th>`).join("");
  const bodyRows = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`)
    .join("\n");
  const html = `<div class="table-wrap">
<table>
<thead><tr>${headCells}</tr></thead>
<tbody>
${bodyRows}
</tbody>
</table>
</div>`;
  return { html, next: index };
}

function splitRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      out.push(`<pre class="prompt"><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${renderInline(heading[2].trim())}</h${level}>`);
      index += 1;
      continue;
    }

    if (line.startsWith("|") && index + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[index + 1])) {
      const table = renderTable(lines, index);
      out.push(table.html);
      index = table.next;
      continue;
    }

    if (line.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].startsWith(">")) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      out.push(`<blockquote class="callout plain"><p>${renderInline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^- \[[ xX]\]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^- \[[ xX]\]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^- \[[ xX]\]\s+/, ""));
        index += 1;
      }
      out.push(
        `<ul class="checklist">\n${items.map((item) => `  <li>${renderInline(item)}</li>`).join("\n")}\n</ul>`,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^[-*]\s+/, ""));
        index += 1;
      }
      out.push(`<ul>\n${items.map((item) => `  <li>${renderInline(item)}</li>`).join("\n")}\n</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      out.push(`<ol>\n${items.map((item) => `  <li>${renderInline(item)}</li>`).join("\n")}\n</ol>`);
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() !== "" && !isBlockStart(lines, index)) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    out.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
  }

  return out.join("\n");
}

function chapterNav(currentFile) {
  const links = [
    ["01-start-here.html", "Start here"],
    ["02-permits-and-local-rules.html", "Permits"],
    ["03-menu-and-ai.html", "Menu"],
    ["04-prep-schedules.html", "Prep"],
    ["05-social-posts.html", "Social"],
    ["06-launch-checklist.html", "Launch"],
  ];
  const items = links
    .map(([file, label]) => {
      const current = file === currentFile ? ' aria-current="page"' : "";
      return `<li><a href="${file}"${current}>${label}</a></li>`;
    })
    .join("\n          ");
  return `<nav class="site-nav" aria-label="Manual chapters">
        <ul>
          ${items}
          <li><a href="../index.html#printables">Printables</a></li>
        </ul>
      </nav>`;
}

function pageShell({ title, description, body, chapter = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Solo Cart Playbook</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="stylesheet" href="../assets/styles.css">
</head>
<body data-page="${escapeHtml(chapter)}">
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="../index.html">
        <span class="brand-mark" aria-hidden="true">SC</span>
        <span>Solo Cart Playbook<small>by Asdale Dynamics, LLC</small></span>
      </a>
      ${chapterNav(chapter)}
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="wrap">
      <p><strong>Solo Cart Playbook</strong> is a free, local-first kit from Asdale Dynamics, LLC. It is general organizing and writing help, not legal, tax, insurance, or food-safety advice. Confirm every rule with the office that regulates it.</p>
      <ul class="footer-links">
        <li><a href="../index.html">Kit home</a></li>
        <li><a href="../index.html#printables">Printables</a></li>
        <li><a href="../index.html#about">About the kit</a></li>
      </ul>
      <p class="small">Copyright &copy; 2026 Asdale Dynamics, LLC. MIT licensed. No account, no cloud, no tracking.</p>
    </div>
  </footer>
  <script src="../assets/app.js" defer></script>
</body>
</html>
`;
}

async function build() {
  await mkdir(outDir, { recursive: true });
  const entries = (await readdir(docsDir)).filter((name) => name.endsWith(".md")).sort();
  const built = [];

  for (const entry of entries) {
    const markdown = await readFile(path.join(docsDir, entry), "utf8");
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const titleLine = lines.find((line) => line.startsWith("# "));
    if (!titleLine) {
      throw new Error(`Missing top-level heading in docs/${entry}`);
    }
    const title = titleLine.slice(2).trim();
    const firstHeadingIndex = lines.indexOf(titleLine);
    const bodyMarkdown = lines.slice(firstHeadingIndex + 1).join("\n").trim();
    const htmlBody = renderMarkdown(bodyMarkdown);
    const number = entry.slice(0, 2);
    const description = `Chapter ${number} of the Solo Cart Playbook: ${title}. A calm, plain-English guide for solo food-truck and cart owners.`;

    const main = `<main id="main">
    <section class="page-head">
      <div class="wrap-narrow">
        <p class="eyebrow">Solo Cart Playbook &middot; Chapter ${number}</p>
        <h1>${escapeHtml(title)}</h1>
        <p class="lede">Plain-English guidance for one person handling permits, the menu, prep, and social posts. No account, no cloud.</p>
      </div>
    </section>
    <article class="article">
      <div class="wrap-narrow">
${htmlBody}
      </div>
    </article>
  </main>`;

    const html = pageShell({
      title,
      description,
      body: main,
      chapter: entry.replace(/\.md$/, ""),
    });
    const outFile = path.join(outDir, entry.replace(/\.md$/, ".html"));
    await writeFile(outFile, html, "utf8");
    built.push(`site/chapters/${entry.replace(/\.md$/, ".html")}`);
  }

  return built;
}

const built = await build();
console.log(`Built ${built.length} chapter pages:`);
for (const file of built) console.log(`  ${file}`);
