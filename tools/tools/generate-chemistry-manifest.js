#!/usr/bin/env node
/**
 * Generates chemistry-lessons-data.js by scanning chemistry-week*.html files.
 *
 * Run from the repo root:
 *     node tools/generate-chemistry-manifest.js
 *
 * What it does:
 *   - Finds every chemistry-weekN-dayM*.html file in the repo root
 *   - Extracts the title from each file's <h1> tag
 *   - Extracts the storage key from `var KEY = "..."` (falls back to a derived key)
 *   - Detects payment-gated files by the -test / -mock suffix and common payment keywords
 *   - Writes chemistry-lessons-data.js, sorted by week then day
 *
 * Re-run this whenever you add or rename lesson files.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "chemistry-lessons-data.js");

const files = fs.readdirSync(ROOT)
  .filter(f => /^chemistry-week\d+-day\d+.*\.html$/i.test(f))
  .sort();

if (files.length === 0) {
  console.error("No chemistry-week*.html files found in", ROOT);
  process.exit(1);
}

const entries = [];
const warnings = [];

files.forEach(file => {
  const fullPath = path.join(ROOT, file);
  const content = fs.readFileSync(fullPath, "utf8");

  const m = file.match(/^chemistry-week(\d+)-day(\d+)(?:-([a-z0-9]+))?\.html$/i);
  if (!m) { warnings.push("Could not parse filename: " + file); return; }
  const week = parseInt(m[1], 10);
  const day = parseInt(m[2], 10);
  const suffix = (m[3] || "").toLowerCase();
  const isSpecial = !!suffix;

  // --- Title: prefer <h1>, fall back to <title> ---
  let title = "";
  const h1 = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) {
    title = h1[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }
  if (!title) {
    const t = content.match(/<title>([^<]+)<\/title>/i);
    if (t) title = t[1].replace(/\s+/g, " ").trim();
  }
  if (!title) title = "Week " + week + ", Day " + day;

  // --- Storage key ---
  let storageKey = "";
  const keyMatch = content.match(/(?:var|let|const)\s+KEY\s*=\s*["']([^"']+)["']/);
  if (keyMatch) {
    storageKey = keyMatch[1];
  } else {
    storageKey = "jamb-chem-w" + week + "d" + day + (suffix ? "-" + suffix : "");
    warnings.push(file + ": no KEY found, derived storage key as " + storageKey);
  }

  // --- Reading time ---
  let minutes = 80;
  const mm = content.match(/About\s+(\d+)\s+minutes/i);
  if (mm) minutes = parseInt(mm[1], 10);

  // --- Payment detection ---
  // Strong signals: an explicit paywall keyword in the file.
  const payHits = /paystack|flutterwave|opay|monnify|paywall|payment|unlock.{0,20}pay|pay.{0,20}unlock|₦|NGN\s*\d/i.test(content);
  // Weak signal: the filename suffix.
  const suffixIsTestOrMock = /^(test|mock)/i.test(suffix);
  const paid = payHits || suffixIsTestOrMock;

  // --- Category ---
  let category = "lesson";
  if (/^mock/i.test(suffix)) category = "mock";
  else if (/^test/i.test(suffix)) category = "test";

  entries.push({
    week,
    day,
    file,
    title,
    minutes,
    storageKey,
    category,
    ...(paid ? { paid: true } : {})
  });
});

entries.sort((a, b) => a.week - b.week || a.day - b.day);

const header = [
  "// Chemistry lessons manifest — AUTO-GENERATED.",
  "// Do not edit by hand; edit the source lesson files or the generator instead.",
  "// Regenerate with:  node tools/generate-chemistry-manifest.js",
  "//",
  "// Generated: " + new Date().toISOString(),
  "// Lessons:   " + entries.length,
  "// Paid:      " + entries.filter(e => e.paid).length,
  "//",
  "// Entry fields:",
  "//   week / day     — sort order",
  "//   file           — filename relative to repo root",
  "//   title          — the lesson topic (from the file's <h1>)",
  "//   minutes        — estimated reading time",
  "//   storageKey     — localStorage key the lesson uses for its progress",
  "//   category       — \"lesson\" (default), \"test\", or \"mock\"",
  "//   paid           — true when the file has a payment gate",
  "//",
  "// This file is loaded by chemistry-lessons.html (and any future page that needs",
  "// the chemistry course map). Do not commit manual edits to this file — run the",
  "// generator instead so the entries always match the real files.",
  "window.CHEM_LESSONS = " + JSON.stringify(entries, null, 2) + ";",
  ""
].join("\n");

fs.writeFileSync(OUT, header, "utf8");

console.log("✓ Wrote " + OUT);
console.log("  " + entries.length + " lessons, sorted by week and day");
console.log("  " + entries.filter(e => e.paid).length + " paid (mocks/tests)");
console.log("  " + entries.filter(e => !e.paid).length + " free lessons");
if (warnings.length) {
  console.log("\nWarnings:");
  warnings.forEach(w => console.log("  - " + w));
}
