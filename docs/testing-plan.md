# Testing Plan — Phase 1 & Phase 2

## Tooling

- **Test runner:** Node's built-in test runner (`node:test` + `node:assert`).
  Free, no dependencies, ships with Node. No Vitest/Jest needed for this
  scope.
- **CI:** GitHub Actions, free tier (public repo). Runs `npm test` (which
  wraps `node --test`) on push and PR to `main`/`dev`.
- All tests run offline — they import local ES modules and a local JSON
  fixture, no network calls, no real system clock reliance for logic tests.

## What's covered

### 1. Rotation logic (`js/rotation.js`) — FR-2, FR-6
- **Deterministic for a given date:** calling `getEntryForDate` twice with
  the same injected date and same entries array returns the same entry.
- **Changes at the day boundary:** entry for day N differs from day N+1
  when there is more than one entry (using a small fixture set sized so a
  boundary crossing is guaranteed to change the index).
- **No repeats until the full set cycles:** over `entries.length`
  consecutive days starting at the epoch, every entry appears exactly once;
  the (length+1)th day repeats the first day's entry (start of the next
  cycle).
- **Epoch-relative correctness:** a date before the epoch resolves to a
  negative day index that still wraps correctly (no crash, valid index).
- Dates are injected `Date` objects constructed explicitly in each test —
  the real system clock (`new Date()` with no args) is never used inside
  the rotation unit tests.

### 2. Data integrity (`js/validateEntries.js` + `data/entries.json`) — FR-5, FR-11
- Every entry in the real seed file has all required fields
  (`id`, `spanish_text`, `english_text`, `type`, `source`) non-empty.
- Every entry's `type` is exactly `"word"` or `"sentence"`.
- Every entry's `difficulty`, when present, is an integer 1-5.
- No duplicate `id` values in the seed file.
- The seed file has at least 30 entries (FR-5's original "~30+" floor).
- **Hints (FR-11):** every entry in the real seed file has a non-empty
  `hint`, and no `hint` contains its own `spanish_text` or `english_text`
  as a substring (case-insensitive) — a hint that contains the answer
  fails its purpose. Checked both as a `validateEntry` unit rule and
  against the real seed file.
- **No duplicate translations:** no two entries share a `spanish_text` or
  an `english_text` (case-insensitive). This is a correctness requirement
  for practice, not just tidiness: two entries sharing an `english_text`
  give the EN→ES prompt two legitimate answers, but FR-10's exact match
  accepts only one, so the learner would be marked wrong for a correct
  answer. Regression test for a real collision found while expanding the
  dataset (`el desafío` / `el reto` both glossed "the challenge").
- Unit tests for `validateEntry`/`validateEntries` themselves, using small
  synthetic fixtures, covering: a fully valid entry, a missing field, an
  invalid type, an out-of-range difficulty, a duplicate id, an
  answer-leaking hint, a blank hint, and duplicate texts.

### 3. History (`js/rotation.js`'s `getHistory`) — FR-4
- For an injected date range, `getHistory` returns one entry per calendar
  day in the range, most-recent-first.
- Each returned item's `entry` matches exactly what `getEntryForDate` would
  independently compute for that same date (cross-checks the two code
  paths agree — this is what guarantees the history view can't drift from
  "what rotation would have produced").
- Dates in the returned items render to the expected ISO string via
  `formatDateISO`.

### 4. Writing practice logic (`js/practiceLogic.js`) — FR-7, FR-8, FR-9, FR-10
- **Answer checking (`checkAnswer`):** case-insensitive (`"Hola"` matches
  `"hola"`), leading/trailing whitespace ignored, exact match required
  otherwise (no fuzzy/partial credit — a single wrong character fails),
  empty/whitespace-only input never matches a non-empty expected answer.
- **Prompt selection (`pickRandomEntry`, `pickDirection`):** deterministic
  given an injected RNG function (e.g. a function returning a fixed
  sequence of values in `[0, 1)`), so prompt selection is testable without
  relying on `Math.random`. Covers: picking index 0 vs. the last index vs.
  a middle index from a fixture array, and each direction ("es-to-en",
  "en-to-es") being selected correctly for its corresponding RNG value.
- **Direction determines prompt/expected pairing:** given a fixed entry and
  each direction, the prompt text and expected-answer text swap correctly
  between `spanish_text` and `english_text`.

## Explicitly out of scope

- Browser rendering / DOM behavior (`app.js`, `history.js`, `practice.js`
  DOM wiring) — not unit-testable without a browser and adds a dependency
  for little value at this scope; verified manually instead (see
  PROGRESS.md).
- Any third-party library or browser API behavior (there are none in
  Phase 1/2 beyond `fetch`, which is only used in the DOM-wiring files that
  are out of scope above).
- Fuzzy/synonym-aware answer matching — explicitly out of scope per FR-10
  and the MVP non-goal of grammar grading, so there is nothing to test
  beyond exact (normalized) string comparison.

## File layout

- `tests/rotation.test.js`
- `tests/validateEntries.test.js`
- `tests/data-integrity.test.js` (loads the real `data/entries.json`)
- `tests/practiceLogic.test.js`
- `.github/workflows/test.yml` — runs `npm test` on push/PR.
