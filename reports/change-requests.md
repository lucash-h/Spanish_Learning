# Change Requests / Decisions Log

This file logs places where I deviated from, or made a judgment call resolving
ambiguity in, `RequirementDoc.md`. Per `CLAUDE.md`, no requirement is changed
unilaterally without being logged here first, and the documented requirement
is still built to unless genuinely impossible.

## Filename mismatch (not a requirement change, noted for clarity)

`CLAUDE.md` says: "Build Phase 1 only as defined in
`spanish-app-mvp-requirements.md` in the repo root." The actual file in the
repo root is `RequirementDoc.md`. There is no other requirements file. I am
treating `RequirementDoc.md` as the canonical requirements doc referenced by
`CLAUDE.md`. No content decision was made here — just a filename note in case
the mismatch is unintentional.

## Open question (section 7): history data storage — resolved as "neither"

Section 7 asks whether history/vocab log data should be per-browser
(localStorage) or synced somewhere. For Phase 1, neither is needed: rotation
is fully deterministic (FR-2, FR-6), so the entry for *any* past date can be
recomputed on the fly from `data/entries.json` plus the date — there is
nothing stateful to store. The history view (FR-4) is implemented by
iterating dates from a fixed launch epoch to today and recomputing each
day's entry. This is the simplest option that satisfies Phase 1 and avoids
introducing any storage layer (local or synced) that Phase 1 doesn't need.

## Data model: `date_featured` is computed, not stored

Section 3.3's `entries` data model lists `date_featured` as a field on each
entry. In the seed JSON file (FR-5, hand-editable, single file), I did not
store `date_featured` per entry. Storing it would require the file to be
re-edited by hand as time passes, or it would drift out of sync with actual
rotation — contradicting "hand-editable without tooling" (3.4) and
determinism (FR-2). Instead, `date_featured` is derived at runtime from a
fixed epoch date + the entry's fixed position in the array (index = days
since epoch, mod entry count). The seed file only stores the static per-entry
fields (id, spanish_text, english_text, type, source, difficulty). This is
functionally equivalent to the data model's intent (every entry has a
computable date_featured) without the maintenance burden.

## Rotation epoch choice

Rotation needs a fixed reference date ("day 0") to compute a deterministic
index. I used the app's build date (2026-08-06) as the epoch rather than an
arbitrary earlier date. This keeps the history view (FR-4) bounded to actual
days the app has been live, rather than retroactively "back-filling" history
for years before the app existed. This is an implementation default, not a
requirements deviation — nothing in the doc specifies an epoch.

## New feature: stepper (cycle-through) mode on the history view

Not driven by a requirement in `RequirementDoc.md` — the user directly asked
for the ability to "cycle through words" beyond the daily word-of-day. FR-4
only requires a history *list*; there's no FR for one-at-a-time browsing of
past entries. This isn't a change to an existing requirement, so nothing
about the existing FRs was touched.

Implementation: `history.html` still renders the full dated list by default
(keeps acceptance criterion 3.6 "History view lists all past entries with
dates" satisfied). A "Cycle through entries" toggle switches to a
single-entry view with Older/Newer buttons that step through the same
`getHistory()`-derived array index by index, reusing the entry-card markup
(now factored into `js/entryCard.js`, shared with `index.html`). No new data,
no new rotation logic, no stored state — purely a second way to view data
that already exists.

## New feature: "browse other words" stepper on the today view

Also not driven by a requirement — the user wants a way to look at more
than just today's single featured entry (FR-1 intentionally limits the
featured slot to exactly one entry per day) without waiting for rotation.
Nothing about FR-1/FR-2/FR-6 changes: the deterministic word-of-day still
renders first and is unaffected.

Implementation: `index.html` gained a "Browse other words" toggle below the
entry card. It opens a stepper (shared `js/stepper.js`, extracted from the
history stepper) over the *full* `data/entries.json` array in file order,
starting at today's featured entry's index, wrapping around at both ends
(unlike the bounded history stepper — there's no "oldest"/"newest" concept
for a static list browsed outside of the date rotation). Entries shown this
way have no date tag (`entryCard.js`'s `date` param is now optional) since
they aren't tied to a specific day. No new data, no persisted state, no
change to rotation logic.

## Scope change: Phase 2 (Writing Practice) added, old Phase 2/3 renumbered

Per direct instruction from the project owner (not a unilateral change), scope
was expanded past Phase 1. The request was for translation writing practice
(type the English for a shown Spanish word/sentence, or vice versa) — a
feature that didn't exist anywhere in `RequirementDoc.md`. It doesn't match
old Phase 2 (bilingual RSS article pulling) or old Phase 3 (spoken practice
via Web Speech API), so rather than force-fitting it into either, it was
inserted as a new Phase 2 with its own FRs (FR-7–FR-10), and the two existing
post-MVP phases were renumbered: old Phase 2 (article pulling) → Phase 3
(FR-11–FR-14), old Phase 3 (speech) → Phase 4 (FR-15–FR-18). `CLAUDE.md`'s
scope section was updated to match (Phase 1 + Phase 2 now in scope; Phase 3/4
still explicitly out of scope).

Design decision made resolving the new open question this raised (should
practice attempts be scored/logged over time?): scoped out of Phase 2 per the
user's own answer that writing practice should be standalone, using only the
existing `data/entries.json` set — no persisted attempt history, no new data
model. Noted as a new open question in section 8 for a possible future phase,
not built now.

## Phase 1/2 revision: hints, larger dataset, visual redesign

Requested directly by the project owner on 2026-08-06: revise the existing
Phase 1/2 implementation to look and feel better, add hints to writing
practice, and grow the entry dataset substantially. Doc changes made to
match, rather than building undocumented behaviour:

- **FR-11 added** to Phase 2 — a per-entry, hand-written contextual hint,
  revealable on demand, which must not contain the answer. Chosen over a
  progressive letter-reveal hint (the alternative considered) because the
  owner picked contextual clues; it's more useful for learning but means
  every entry needs a hand-authored hint, which is the main cost of this
  change.
- **`hint` added to the Phase 1 data model** (section 3.3). It's used by
  Phase 2 but stored per entry, so it belongs to the entry model.
- **FR-5 reworded** — the "~30+ entries" launch minimum is kept as history
  but the dataset is now ~150 entries. This is still a single hand-editable
  JSON file per 3.4, just a bigger one.
- **Presentation-quality NFR added** to section 3.4. The original doc said
  nothing about how the app should look, which made "make it look better"
  unmeasurable. The new NFR states the bar (type scale, spacing rhythm,
  focus states, hierarchy, light/dark) while explicitly restating that it
  does not license a framework or build step.
- **Phase 3/4 FRs renumbered again** to make room for FR-11: articles are
  now FR-12–FR-15, speech is FR-16–FR-19.

### Rotation impact of growing the dataset (noted, not a problem)

Rotation is `daysSinceEpoch mod entries.length`, so changing the entry count
changes which entry any given day maps to. In practice this is invisible
here: the epoch is 2026-08-06 and today is 2026-08-06, so day index 0 maps
to entry index 0 under any array length, and the only day of history that
exists is unaffected. FR-6 ("no repeat until the full set has cycled") still
holds — it's a property of the modulo walk, not of the specific length. If
the dataset is edited again *after* meaningful history accumulates, past
days would re-derive to different entries than were actually shown; that's
inherent to the computed-`date_featured` decision logged above and is
acceptable while the app has no stored history.

## Hosting: GitHub Pages instead of Netlify/Vercel

Section 6 lists Netlify/Vercel free tier as the hosting choice, and 3.4 says
"preferred" not mandated. Since the project already lives in a GitHub repo
and Phase 1 is plain static files with zero build step, GitHub Pages is an
equally zero-cost static host with one less external account/service to set
up. The output is plain static HTML/CSS/JS with no host-specific config, so
it deploys unmodified to Netlify or Vercel too if preferred later.
