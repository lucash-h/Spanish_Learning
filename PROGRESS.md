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

- **Phase 1/2 revision, 2026-08-06** (owner request: better look and feel,
  hints, bigger dataset). Doc changes logged in `reports/change-requests.md`;
  FR-11 added, Phase 3/4 FRs renumbered to FR-12–FR-15 / FR-16–FR-19.
  - `data/entries.json` grown from 32 to **150** entries, every one with a
    hand-written `hint`. Difficulties spread 1-5 (30/36/32/31/21), 99 words
    and 51 sentences, ordered so difficulty varies day to day rather than
    running easy-to-hard in blocks.
  - **FR-11 hints:** "Show hint" on the practice page (hidden by default,
    resets per prompt) and a collapsed `<details>` hint on the entry card
    shared by the Today, History-stepper and Browse views.
  - `js/validateEntries.js` now checks that a `hint` is a non-empty string
    and does not contain its own `spanish_text`/`english_text`, and that no
    two entries share a `spanish_text` or `english_text`.
  - **Bug found and fixed while expanding the data:** `el desafío` and
    `el reto` were both glossed "the challenge", so the EN→ES prompt had
    two valid answers but FR-10's exact match accepted only one. `el reto`
    is now "the dare", and the duplicate-text rule above is a regression
    test for it.
  - `css/style.css` rewritten against the new presentation NFR (3.4):
    design tokens, ~1.25 type scale, 4px spacing rhythm, card elevation,
    primary/secondary button hierarchy, difficulty pips replacing the
    "difficulty 3" text tag, `aria-current` nav highlighting, shared
    focus-visible treatment, and a reduced-motion guard. A dark-mode
    contrast bug (white text on the light accent) was caught in screenshot
    review and fixed with an explicit `--accent-fg` token.
  - Tests: 41/41 passing across the Phase 1/2 suite (was 28). Testing plan
    updated before the tests were written, per CLAUDE.md.
  - Verified in headless Chromium, light and dark: hint reveal/reset, no
    hint leaking its answer, correct/incorrect paths, steppers at 150
    entries, nav active states, zero console/page errors.

## In progress
- Nothing mid-flight. The Phase 1/2 revision is implemented, tested, and
  verified.

## Next
- Push, then confirm the Pages deploy (see Blockers). All Phase 1 + Phase 2
  acceptance criteria (3.6, 4.6) are met except the deployed-URL one.

## Wordle-style game — built in parallel, follow-ups outstanding
Commit `bfe04aa` added a Spanish word-guessing game (`wordle.html`,
`js/wordle.js`, `js/wordleLogic.js`, `data/wordle-words.json`,
`css/wordle.css`, `tests/wordleLogic.test.js` — 25 tests, so `npm test`
reports 66 overall rather than the 41 in the Phase 1/2 suite). It was built
concurrently with the Phase 1/2 revision above and landed first; the two
did not touch the same files. Deliberately left outstanding, because the
relevant files were mid-edit at the time:

- ~~No nav link~~ **done** — a "Game" link is now in the nav on all four
  pages, so the game is reachable rather than URL-only. Done here because
  an unreachable page is a broken deliverable; the scope question below is
  still open and unaffected by it.
- **Not in `RequirementDoc.md`** — no FRs describe it, so it sits outside
  the Phase 1 + Phase 2 scope `CLAUDE.md` defines. Recommended shape is to
  *append* it as a new phase rather than insert, since inserting would
  force a third FR renumbering and invalidate the FR references already
  written into `README.md`, `docs/testing-plan.md` and commit messages.
- **No `reports/change-requests.md` entry**, which the CLAUDE.md process
  requires for a scope change of this kind.
- **No persistence** — refreshing restarts the daily puzzle. Consistent
  with the app's existing no-storage stance, but it is the thing people
  most expect from a daily game.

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
