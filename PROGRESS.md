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
  view now has a "Cycle through entries" stepper — steps through past
  entries one at a time (Older/Newer) reusing the entry-card UI, alongside
  the existing full list (kept, to preserve acceptance criterion 3.6).
  `js/entryCard.js` factored out of `js/app.js` so both the daily view and
  the stepper share one rendering path. Verified in a real
  headless-Chromium run (list count, stepper nav in both directions,
  translation toggle inside the stepper, and toggling back to the list).

## In progress
- Nothing mid-flight. Not yet committed — awaiting user go-ahead.

## Next
- Commit the history-stepper feature once approved. Otherwise Phase 1 is
  functionally done. See "Blockers" for the one remaining step to satisfy
  the "deployed, publicly reachable URL" acceptance criterion.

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
