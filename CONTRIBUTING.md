# Adding or correcting questions

All questions live in `questions.js` (one shared bank for the practice centre and the mock exam).

## Before you start

- **Node.js 20+** is required to run the validator. Check with `node --version`.
- **The validator lives at `tools/validate-questions.js`.** Run it from the repo root:

  ```bash
  node tools/validate-questions.js
  ```

  It exits `0` and prints `OK — question bank is valid.` when everything is fine,
  or exits `1` and lists every error otherwise.
- **A GitHub check runs the same validator on every pull request.** If your PR
  is red, open the failed step and read the error list — it names the exact
  question id that is broken.

## Add a question

1. Open `questions.js` and copy an existing record near the end of
   `QUESTION_BANK`. Give the new record the **next free id for its subject**
   (e.g. `phy-0064` for Physics, `eng-0079` for English). IDs must be unique
   across the whole bank.
2. Fill every field:

   | Field | Value |
   |---|---|
   | `id` | `<subject-prefix>-<4-digit serial>`, e.g. `phy-0064` |
   | `subject` | One of: `english`, `mathematics`, `physics`, `chemistry`, `biology`, `economics`, `government`, `accounting` |
   | `topic` | An existing topic name for that subject (or `"Wounds to Wings"` for novel questions — see below) |
   | `difficulty` | `"easy"`, `"moderate"`, `"hard"`, or `null` if you haven't graded it yet |
   | `q` | The question text (minimum 8 characters; make it self-contained) |
   | `opts` | Exactly **4** options, all distinct |
   | `ans` | `0`, `1`, `2`, or `3` — the index of the correct option |
   | `explanation` | A worked explanation that teaches the reasoning, not just the answer |
   | `status` | See the status table below |
   | `origin` | Where the question came from, e.g. `"teacher-<name>-2026-11"` or `"new-2027"` |
   | `passage` | *(optional)* Only for comprehension questions; must match a key in `PASSAGES` |

3. Run the validator:

   ```bash
   node tools/validate-questions.js
   ```

   Fix any errors it reports, then re-run until it says **`OK — question bank is valid.`**

4. Open a pull request. Do not commit straight to `main`.

## Retire a question (never delete)

When a question falls out of the syllabus, its reading text is replaced, or an
error can't be fixed without rewriting the whole item, **do not delete it** —
change its `status` field to `"retired"`:

```json
{ "id": "eng-0051", "status": "retired", ... }
```

Both `practice.html` and `cbt-exam.html` skip any question with
`status === "retired"`, and the validator does not count retired questions
toward the mock-exam capacity minimums. The record stays in the file so the
history is visible and so any in-progress exam attempt stored on a student's
device can still be scored.

This is what we did to the ten *Lekki Headmaster* questions
(`eng-0051`–`eng-0060`) when JAMB moved the 2027 Use of English reading text to
*Wounds to Wings*.

## The 2027 JAMB novel

JAMB's prescribed Use of English reading text for the **2027 UTME** is:

> ***Wounds to Wings*** **by Samuel Adekoya** (Centurion Communication).
> It replaces *The Lekki Headmaster* by Kabir Alabi Garba, used for 2025 and 2026.

Every new question about the novel **must use the exact topic string**:

```json
{ "topic": "Wounds to Wings", ... }
```

The validator counts how many usable (non-retired, non-passage) questions
exist for that topic and **fails the build** if there are fewer than **15** —
the number `cbt-exam.html` samples into each paper.

When JAMB announces the next cycle's text:

1. Change `NOVEL_TOPIC` and `NOVEL_COUNT` at the top of `cbt-exam.html`'s script.
2. Change the same two constants in `tools/validate-questions.js`.
3. Retire the current novel questions (do not delete them).
4. Add the new novel questions with the new `topic` string.

Four places move together — search the repo for `Wounds to Wings` to make sure
you found them all.

## The `status` field

Use one of these values:

| Value | Meaning |
|---|---|
| `"expert-verified"` | Checked and signed off by a subject expert against the JAMB IBASS syllabus and past-question patterns. This is the status used by the current bank. |
| `"verified"` | Older synonym for `expert-verified`, kept for backward compatibility. |
| `"ai-reviewed"` | Reviewed by an AI but not yet by a human subject expert. Use this for drafts. |
| `"needs-review"` | Flagged for a human to look at. Will be skipped or warned about depending on the subject. |
| `"retired"` | Withdrawn from use. Hidden from the apps and not counted toward capacity minimums. |

Only a subject teacher who has checked the question **and its explanation** may
promote a record to `"expert-verified"`.

## What the validator checks

The validator enforces all of the following:

- `id` is present and unique across the whole bank.
- `subject` is one of the eight known subjects.
- `topic` is not empty.
- Question text is at least 8 characters long.
- `opts` has exactly 4 distinct options (compared case-insensitively).
- `ans` is an integer in the range 0–3.
- `difficulty` is `null` or one of `"easy"`, `"moderate"`, `"hard"`.
- `status` is one of the allowed values.
- If `passage` is set, it exists in `PASSAGES`.
- No two questions share the same question text (whitespace/punctuation ignored).
- **English has at least 60 usable questions** (each elective at least 40) — the mock-exam capacity minimums.
- **English has at least 15 usable questions with `topic: "Wounds to Wings"`.**

It also emits warnings (not errors) for questions without a worked explanation,
and for English having fewer than 50 usable non-passage questions.

## Rules

- Write original questions that test the official JAMB syllabus. Do not copy
  questions from paid or copyrighted question banks.
- Check every calculation twice. A wrong answer key teaches students the wrong
  thing.
- Only a subject teacher who has checked the question and explanation may change
  `status` to `"expert-verified"`.
- **Never delete a question.** Retire it with `status: "retired"` instead.
- **Novel questions must use the exact `topic` string** that matches
  `NOVEL_TOPIC` in `cbt-exam.html`. Typos here are what the validator's
  novel-count check exists to catch.
- Never put API keys, passwords or student details in the repository.
- Do not edit `netlify/functions/` unless you are the site owner.

## Local workflow

```bash
# 1. Fork the repo, then clone your fork
git clone https://github.com/<your-username>/naijauni-advisor.git
cd naijauni-advisor

# 2. Create a branch
git checkout -b add-physics-questions-2027

# 3. Edit questions.js (add or retire records)

# 4. Validate locally
node tools/validate-questions.js

# 5. Commit and push
git add questions.js
git commit -m "Add 8 Physics questions on modern physics (2027 syllabus)"
git push -u origin add-physics-questions-2027

# 6. Open a pull request on GitHub — the validator will run automatically
```

If you don't have Node.js installed, the workflow still runs on GitHub once you
open a pull request, but it's faster to install Node locally (https://nodejs.org)
so you catch errors before pushing.
