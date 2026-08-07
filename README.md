# Spanish Word/Sentence of the Day

Phase 1 MVP from `RequirementDoc.md`: a free, static site that shows one
Spanish word or sentence per day, with a toggleable English translation and
a history of past entries. No backend, no build step, no paid services.

## Run locally

Any static file server works — the app is plain HTML/CSS/vanilla JS
(ES modules), served directly.

```bash
npx serve .
# or: python -m http.server 8000
```

Then open `index.html` (e.g. `http://localhost:3000`) in a browser.
`history.html` is linked from the top nav.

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
index.html          Today's entry (FR-1, FR-2, FR-3, FR-6)
history.html         Past entries (FR-4)
css/style.css         Shared styling
js/rotation.js        Deterministic date -> entry logic (pure, tested)
js/validateEntries.js Data integrity checks (pure, tested)
js/app.js             DOM wiring for index.html
js/history.js         DOM wiring for history.html
data/entries.json     Seed dataset — hand-editable, single file (FR-5)
tests/                node:test suite
docs/testing-plan.md  Testing plan (written before the tests)
reports/              Change/decision log against RequirementDoc.md
PROGRESS.md           Live status — done / in progress / next / blockers
```

## Editing entries

`data/entries.json` is a plain array. Add an object with `id`,
`spanish_text`, `english_text`, `type` (`"word"` or `"sentence"`), `source`
(currently always `"manual"`), and optional `difficulty` (integer 1-5).
No other file needs to change — rotation and history are both computed from
the array's length and order, not from any date stored per entry.

## How rotation works

Each entry's date isn't stored — it's computed. The entry shown on a given
day is `entries[daysSinceEpoch(date) mod entries.length]`, where the epoch
is a fixed launch date (`js/rotation.js`). This is deterministic per day
(FR-2) and guarantees no entry repeats until the full set has cycled (FR-6),
since it just walks the fixed-order array. The history view recomputes this
same function for every past day rather than storing anything — see
`reports/change-requests.md` for the reasoning.
