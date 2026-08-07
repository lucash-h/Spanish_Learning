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

## In progress
- Nothing mid-flight.

## Next
- Add deploy config (GitHub Pages) and write `README.md`.

## Blockers / decisions pending
- None currently. See `reports/change-requests.md` for resolved ambiguities.
