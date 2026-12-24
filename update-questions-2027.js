import fs from "node:fs";

const QUESTION_FILE = "questions.js";
const NEW_FILE = "wounds-to-wings-questions.json";
const OLD_IDS = new Set([
  "eng-0051","eng-0052","eng-0053","eng-0054","eng-0055",
  "eng-0056","eng-0057","eng-0058","eng-0059","eng-0060"
]);

const newRecords = JSON.parse(fs.readFileSync(NEW_FILE, "utf8"));
const byId = new Map(newRecords.map(q => [q.id, JSON.stringify(q)]));

let text = fs.readFileSync(QUESTION_FILE, "utf8");
let lines = text.split(/\r?\n/);
let replaced = 0;

lines = lines.map(line => {
  const match = line.match(/^\{"id":"(eng-\d{4})"/);
  if (match && OLD_IDS.has(match[1]) && byId.has(match[1])) {
    replaced += 1;
    return byId.get(match[1]);
  }
  return line;
});

const extras = newRecords
  .filter(q => !OLD_IDS.has(q.id))
  .map(q => JSON.stringify(q));

const closingIndex = lines.findIndex(line => line.trim() === "];");
if (closingIndex === -1) {
  throw new Error("Could not find the end of QUESTION_BANK (];).");
}

lines.splice(closingIndex, 0, ...extras);
text = lines.join("\n");

text = text.replace(
  /The 2027 English reading text is NOT yet[\s\S]*?topic note in the apps\./,
  "The 2027 English reading text is Wounds to Wings by Samuel Adekoya (confirmed)."
);

fs.writeFileSync(QUESTION_FILE, text, "utf8");
console.log(`Replaced ${replaced} old records and inserted ${extras.length} new records.`);