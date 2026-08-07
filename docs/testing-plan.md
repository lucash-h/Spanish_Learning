# Testing Plan — Phase 1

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

### 2. Data integrity (`js/validateEntries.js` + `data/entries.json`) — FR-5
- Every entry in the real seed file has all required fields
  (`id`, `spanish_text`, `english_text`, `type`, `source`) non-empty.
- Every entry's `type` is exactly `"word"` or `"sentence"`.
- Every entry's `difficulty`, when present, is an integer 1-5.
- No duplicate `id` values in the seed file.
- The seed file has at least 30 entries (FR-5's "~30+").
- Unit tests for `validateEntry`/`validateEntries` themselves, using small
  synthetic fixtures, covering: a fully valid entry, a missing field, an
  invalid type, an out-of-range difficulty, and a duplicate id.

### 3. History (`js/rotation.js`'s `getHistory`) — FR-4
- For an injected date range, `getHistory` returns one entry per calendar
  day in the range, most-recent-first.
- Each returned item's `entry` matches exactly what `getEntryForDate` would
  independently compute for that same date (cross-checks the two code
  paths agree — this is what guarantees the history view can't drift from
  "what rotation would have produced").
- Dates in the returned items render to the expected ISO string via
  `formatDateISO`.

## Explicitly out of scope

- Browser rendering / DOM behavior (`app.js`, `history.js` DOM wiring) —
  not unit-testable without a browser and adds a dependency for little
  value at this scope; verified manually instead (see PROGRESS.md).
- Any third-party library or browser API behavior (there are none in
  Phase 1 beyond `fetch`, which is only used in the DOM-wiring files that
  are out of scope above).

## File layout

- `tests/rotation.test.js`
- `tests/validateEntries.test.js`
- `tests/data-integrity.test.js` (loads the real `data/entries.json`)
- `.github/workflows/test.yml` — runs `npm test` on push/PR.
