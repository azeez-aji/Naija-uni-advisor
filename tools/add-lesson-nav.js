#!/usr/bin/env node
/**
 * Injects a consistent "back" navigation bar at the top of every
 * chemistry-week*.html lesson page.
 *
 * Run from the repo root:
 *     node tools/add-lesson-nav.js
 *
 * What it adds (right after <body>):
 *   - left:  "← All Chemistry lessons"  -> chemistry-lessons.html
 *   - right: "NaijaUni Home"            -> index.html
 *            "Practice"                 -> practice.html
 *            "Mock exam"                -> cbt-exam.html
 *
 * Safe to re-run: files that already contain class="nu-backbar" are skipped.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

const files = fs.readdirSync(ROOT)
  .filter(f => /^chemistry-week\d+-day\d+.*\.html$/i.test(f))
  .sort();

if (files.length === 0) {
  console.error("No chemistry-week*.html files found in", ROOT);
  process.exit(1);
}

const SNIPPET = `
<div class="nu-backbar" style="background:#0B2B29;color:#F6F8F7;font-family:'Public Sans',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;font-size:14px;line-height:1.4;border-bottom:2px solid #E3A23C;position:relative;z-index:50;">
  <div style="max-width:760px;margin:0 auto;padding:9px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
    <a href="chemistry-lessons.html" style="color:#F6F8F7;text-decoration:none;font-weight:600;white-space:nowrap;">← All Chemistry lessons</a>
    <span style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
      <a href="index.html" style="color:#F6F8F7;text-decoration:none;white-space:nowrap;">NaijaUni Home</a>
      <a href="practice.html" style="color:#F6F8F7;text-decoration:none;white-space:nowrap;">Practice</a>
      <a href="cbt-exam.html" style="color:#F6F8F7;text-decoration:none;white-space:nowrap;">Mock exam</a>
    </span>
  </div>
</div>`;

let updated = 0, skipped = 0;

files.forEach(file => {
  const full = path.join(ROOT, file);
  let html = fs.readFileSync(full, "utf8");

  if (html.includes('nu-backbar')) {
    skipped++;
    return;
  }

  const bodyMatch = html.match(/<body[^>]*>/i);
  if (!bodyMatch) {
    console.log("No <body> tag found in", file);
    return;
  }

  const insertAt = bodyMatch.index + bodyMatch[0].length;
  html = html.slice(0, insertAt) + "\n" + SNIPPET + "\n" + html.slice(insertAt);
  fs.writeFileSync(full, html, "utf8");
  updated++;
});

console.log(`✓ Updated ${updated} file(s), skipped ${skipped} (already had the bar).`);
