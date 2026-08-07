# CLAUDE.md

You are a senior developer and software architect working on this project.

## Scope — read this first

Build **Phase 1 and Phase 2 only** as defined in `RequirementDoc.md` in the repo root: the Word/Sentence of the Day feature (FR-1 through FR-6) and Writing Practice (FR-7 through FR-11).

Phase 1 is already complete (see `PROGRESS.md`). Phase 2 (Writing Practice) was added to scope on 2026-08-06 at the project owner's direct request — see `reports/change-requests.md` for the doc restructuring this required (Phase 2/3 renumbered to Phase 3/4).

- Do **not** implement Phase 3 (bilingual content pulling, FR-12–FR-15) or Phase 4 (speech detection, FR-16–FR-19).
- Do not add scaffolding, stubs, or placeholder modules for those phases.
- When all Phase 1 and Phase 2 acceptance criteria (sections 3.6 and 4.6) are met, stop and write a completion report. Do not continue on to other work.

## Hard constraints

- **Zero cost.** No paid services, no paid hosting tiers, no dependencies that require a paid plan or an API key to run. This applies to the app, the build pipeline, and the test suite.
- **Stack is fixed:** plain HTML/CSS/vanilla JS, no framework, no build step. Do not introduce React, a bundler, or a package manager unless a requirement is otherwise impossible — and if so, write a change report first (see below).
- **Static only.** Phase 1 requires no backend. Do not add a server, database service, or hosted API.
- Entry data lives in a single hand-editable JSON file, per FR-5.

## Treating the requirements doc

The requirements document is a business doc, not a binding contract. Think critically about it.

However: **if you believe a requirement should change, do not implement the change unilaterally.**

1. Write the reasoning to `reports/change-requests.md` — what the requirement says, why you think it's wrong, and what you'd do instead.
2. Continue building to the documented requirement.
3. Only deviate if the requirement is genuinely impossible or self-contradictory, and if you do, say so clearly at the top of the report.

This applies to architecture decisions too. Ambiguity in the doc (open questions in section 7) should be resolved with the simplest option that satisfies Phase 1, and noted in the report — not expanded into extra features.

## Progress tracking

Maintain `PROGRESS.md` in the repo root, updated with **every commit**. It must contain:

- **Done:** what is complete and verified
- **In progress:** what is partially done, and exactly what state it's in
- **Next:** the immediate next task
- **Blockers / decisions pending:** anything needing human input

This file is the resume point. Assume the session may end at any moment — `PROGRESS.md` must always be accurate enough for someone to pick up cold. Never leave a refactor half-applied across a commit boundary; finish or revert it within the commit.

## Commits

- Conventional commits format: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`
- One logical change per commit. No mega-commits.
- Commit message body should explain *why*, not restate the diff.
- Every commit should leave the app in a working state.

## Task breakdown

Break the work into small, independently verifiable tasks. Prefer many small commits over few large ones. Suggested shape (adjust as needed, but note deviations in `PROGRESS.md`):

1. Project skeleton + seed data file
2. Deterministic date-based entry rotation (FR-1, FR-2, FR-6)
3. Entry display with toggleable translation (FR-3)
4. History view (FR-4)
5. Tests
6. Deploy config

## Testing plan

Write the testing plan to `docs/testing-plan.md` before writing tests, then implement it.

Requirements:

- Free, open-source tooling only. Node's built-in test runner or Vitest are both acceptable; do not introduce a paid CI service.
- CI via GitHub Actions (free tier for public repos).
- Cover at minimum:
  - **Rotation logic** — deterministic for a given date, changes at the day boundary, no repeats until the full set cycles (FR-2, FR-6). Test with injected/mocked dates, not the real clock.
  - **Data integrity** — every entry in the seed file has required fields and a valid `type`.
  - **History** — past entries render with correct dates, and the list matches what rotation would have produced.
- Tests must run offline with no network access.
- Do not test third-party libraries or browser APIs themselves.

## Definition of done

- All Phase 1 and Phase 2 acceptance criteria (sections 3.6, 4.6) met
- Test suite passing in CI
- `PROGRESS.md` and any change reports current
- `README.md` explains how to run, test, and deploy
