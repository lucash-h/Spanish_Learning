# Spanish Word/Sentence of the Day

Phase 1 & Phase 2 from `RequirementDoc.md`: a free, static site that shows
one Spanish word or sentence per day (with a toggleable English translation
and a history of past entries), plus a writing-practice mode that quizzes
translation in either direction against the full entry set. No backend, no
build step, no paid services.

## Run locally

Any static file server works — the app is plain HTML/CSS/vanilla JS
(ES modules), served directly.

```bash
npx serve .
# or: python -m http.server 8000
```

Then open `index.html` (e.g. `http://localhost:3000`) in a browser.
`history.html` and `practice.html` are linked from the top nav.

## Test

Requires Node.js 20+. No dependencies to install.

```bash
npm test
```

Runs the suite in `tests/` with Node's built-in test runner (`node --test`).
See `docs/testing-plan.md` for what's covered and why. Tests run offline
and use injected dates, never the real system clock.

CI runs the same command via GitHub Actions on every push/PR to `main`/`dev`
(`.github/workflows/test.yml`).

## Deploy

Deploys as-is to any static host — GitHub Pages, Netlify, or Vercel all
work with zero configuration since there's no build step (see
`reports/change-requests.md` for why GitHub Pages was chosen for this repo).

For GitHub Pages via this repo's workflow:

1. In the repo's **Settings → Pages**, set **Source** to "GitHub Actions".
2. Push to `main` — `.github/workflows/deploy.yml` publishes the repo root.

## Project structure

```
index.html            Today's entry (FR-1, FR-2, FR-3, FR-6)
history.html           Past entries (FR-4)
practice.html           Writing practice (FR-7, FR-8, FR-9, FR-10)
css/style.css           Shared styling
js/rotation.js          Deterministic date -> entry logic (pure, tested)
js/validateEntries.js   Data integrity checks (pure, tested)
js/practiceLogic.js     Answer checking + prompt selection (pure, tested)
js/entryCard.js         Shared entry-card rendering (index.html, steppers)
js/stepper.js           Shared one-at-a-time browsing UI (history, index)
js/app.js               DOM wiring for index.html
js/history.js           DOM wiring for history.html
js/practice.js           DOM wiring for practice.html
data/entries.json       Seed dataset — hand-editable, single file (FR-5)
tests/                  node:test suite
docs/testing-plan.md    Testing plan (written before the tests)
reports/                Change/decision log against RequirementDoc.md
PROGRESS.md             Live status — done / in progress / next / blockers
```

## Editing entries

`data/entries.json` is a plain array of ~150 entries. Add an object with
`id`, `spanish_text`, `english_text`, `type` (`"word"` or `"sentence"`),
`source` (currently always `"manual"`), plus optional `difficulty` (integer
1-5) and `hint`. No other file needs to change — rotation and history are
both computed from the array's length and order, not from any date stored
per entry.

Two rules the test suite enforces, so `npm test` will catch a bad edit:

- **A `hint` must not contain its own `spanish_text` or `english_text`.**
  A hint that includes the answer defeats the point (FR-11).
- **No two entries may share a `spanish_text` or an `english_text`.** Two
  entries glossed the same way would give a practice prompt two valid
  answers while exact matching accepts only one, marking a correct answer
  wrong.

Note that changing the number of entries shifts which entry maps to which
date, since rotation is `daysSinceEpoch mod entries.length`.

## Writing practice

`practice.html` quizzes translation against every entry in
`data/entries.json` (not just today's word). Pick a direction — Spanish →
English, English → Spanish, or Random (re-rolled each prompt) — type your
answer, and submit to see whether it matched. Checking is a simple
case-insensitive, whitespace-trimmed string comparison (FR-10) — no fuzzy
matching or grammar grading, in keeping with the MVP's non-goals. Nothing is
persisted between prompts or page loads; see `reports/change-requests.md`
for why practice-attempt history was left out of Phase 2.

Stuck on a prompt? **Show hint** reveals that entry's hand-written clue —
a gender or conjugation cue, a usage note, or an English cognate — without
giving the answer away (FR-11). Hints are hidden by default and reset with
each new prompt. The same hint is available on the Today and History cards
under a collapsed **Hint** section, as a nudge before revealing the
translation outright.

## How rotation works

Each entry's date isn't stored — it's computed. The entry shown on a given
day is `entries[daysSinceEpoch(date) mod entries.length]`, where the epoch
is a fixed launch date (`js/rotation.js`). This is deterministic per day
(FR-2) and guarantees no entry repeats until the full set has cycled (FR-6),
since it just walks the fixed-order array. The history view recomputes this
same function for every past day rather than storing anything — see
`reports/change-requests.md` for the reasoning.
