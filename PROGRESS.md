# Progress

## Done
- Project skeleton (`data/`, `css/`, `js/`, `tests/`, `docs/`, `reports/`, `.github/workflows/`).
- Seed dataset `data/entries.json` with 32 hand-written entries (words + sentences,
  mix of difficulty 1-5), satisfying FR-5.
- `reports/change-requests.md` logging the filename mismatch (CLAUDE.md references
  `spanish-app-mvp-requirements.md`; actual file is `RequirementDoc.md`) and design
  decisions: `date_featured` is computed, not stored; rotation epoch = app build
  date (2026-08-06); GitHub Pages chosen over Netlify/Vercel.
- `js/rotation.js`: pure, testable date -> entry rotation logic (FR-1, FR-2, FR-6),
  plus `getHistory` for re-deriving past entries with no stored history state.
- `js/validateEntries.js`: data integrity checks (required fields, valid type,
  difficulty range, duplicate ids) used by the test suite.

- `index.html` + `js/app.js`: displays today's entry (Spanish text, type,
  difficulty, date) with a toggleable translation, hidden by default (FR-3).
  Verified in a real headless-Chromium run against a static file server:
  correct entry rendered, toggle button shows/hides translation text.
- `history.html` + `js/history.js`: lists past entries by re-deriving them
  from rotation (FR-4), no stored history state. Verified in the same
  browser run (1 item today, since today == rotation epoch).
- `css/style.css`: shared styling, light/dark aware.

- `docs/testing-plan.md` written before the tests, per CLAUDE.md.
- Test suite (`tests/*.test.js`, Node's built-in `node:test` runner, zero
  deps): rotation determinism/day-boundary/no-repeat-until-cycle/epoch
  wraparound, validateEntries unit tests, and data-integrity tests against
  the real seed file. 16/16 passing locally (`npm test`).
- `.github/workflows/test.yml`: GitHub Actions CI (free tier), runs
  `npm test` on push/PR to `main`/`dev`.
- `package.json` added (no dependencies) solely to declare `"type": "module"`
  and the `npm test` script — does not add a build step or bundler.

- `.github/workflows/deploy.yml`: GitHub Pages deploy workflow, triggers on
  push to `main`.
- `README.md`: run / test / deploy instructions, project structure, and how
  rotation works.

- Extra (not in FR-1..FR-6, logged in `reports/change-requests.md`): history
  view has a "Cycle through entries" stepper — steps through past entries
  one at a time (Older/Newer) reusing the entry-card UI, alongside the
  existing full list (kept, to preserve acceptance criterion 3.6).
  `js/entryCard.js` factored out of `js/app.js` so both the daily view and
  the stepper share one rendering path. Committed as `c99730a`.
- Extra (also logged in `reports/change-requests.md`): `index.html` (today
  view) has a "Browse other words" stepper — steps through the *full*
  entry set (not date-bound), wrapping at both ends, starting from today's
  featured entry. `js/stepper.js` factored out of `history.js` so both
  steppers share one implementation (direction now expressed as explicit
  left/right index deltas + optional wrap, after a bug where the reused
  Older/Newer semantics silently reversed Previous/Next on the browse
  stepper — caught by a headless-Chromium check, fixed before commit).
  `entryCard.js`'s date tag is now optional since browsed entries aren't
  tied to a specific day.

- **Phase 2: Writing Practice (FR-7–FR-10), scope added 2026-08-06** at the
  project owner's request — see `reports/change-requests.md` for the
  RequirementDoc.md/CLAUDE.md restructuring this required (old Phase 2/3
  renumbered to Phase 3/4).
  - `js/practiceLogic.js`: pure answer-checking (case-insensitive,
    whitespace-trimmed exact match, FR-10) and prompt selection
    (`pickRandomEntry`/`pickDirection`/`getPromptForEntry`, injectable RNG
    for deterministic tests, FR-7/FR-8/FR-9).
  - `practice.html` + `js/practice.js`: direction selector (ES→EN, EN→ES,
    Random), prompt card, answer form, correct/incorrect feedback with the
    expected answer shown on a miss, "Next word" to draw a new prompt.
  - Nav links added: Practice from `index.html`/`history.html`, Today/
    History from `practice.html`.
  - `docs/testing-plan.md` updated with the Phase 2 test plan before tests
    were written, per CLAUDE.md. `tests/practiceLogic.test.js` added
    (12 new tests: answer-checking edge cases, RNG-injected prompt
    selection, direction-to-field mapping). 28/28 passing (`npm test`).
  - Verified in a real headless-Chromium run: default direction, correct-
    and wrong-answer feedback paths (with correct/incorrect CSS classes),
    input disabling after submit, "Next word" drawing a fresh prompt,
    direction switching, and nav links between all three pages.
  - No persisted practice-attempt history — see change-requests.md for why
    that was scoped out (logged as an open question in RequirementDoc.md
    section 8 instead).

## In progress
- Nothing mid-flight. Phase 2 is implemented, tested, and verified; not yet
  committed.

## Next
- Commit the Phase 2 (Writing Practice) work once approved, then push.
  After that, all Phase 1 + Phase 2 acceptance criteria (3.6, 4.6) are met
  — see "Blockers" for the one remaining step (GitHub Pages source setting)
  to satisfy the "deployed, publicly reachable URL" criterion.

## Blockers / decisions pending
- **Deployment is not yet live.** `dev` and `main` are both pushed to
  `origin` (user approved), so `.github/workflows/deploy.yml` has run on
  push to `main`. It will fail, though, until the repo owner enables
  "GitHub Actions" as the Pages source at
  https://github.com/lucash-h/Spanish_Learning/settings/pages — that's a
  repo-settings change only the owner can make. Once done, the site
  should be live at https://lucash-h.github.io/Spanish_Learning/, closing
  out acceptance criterion "Deployed, publicly reachable URL" (3.6).

## Blockers / decisions pending
- None currently. See `reports/change-requests.md` for resolved ambiguities.
