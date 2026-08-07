# Spanish Learning App — MVP Requirements

## 1. Overview

A free, self-built Spanish learning app centered on four features: a daily word/sentence highlight, translation writing practice, bilingual (EN↔ES) content ingestion, and speech practice. The MVP scope covers Feature 1 (Word/Sentence of the Day) and Feature 2 (Writing Practice), with Features 3 and 4 defined here for planning but built in later phases.

**Goal:** Ship something usable daily within the first build cycle, using only free/no-cost tools and infrastructure.

**Non-goals for MVP:** grammar grading, user accounts/auth, mobile app, multi-user support, paid APIs of any kind.

---

## 2. Constraints

- **Cost:** $0. No paid APIs, no paid hosting tier, no paid translation services.
- **Hosting:** static-site-friendly (Netlify/Vercel free tier) preferred for MVP; no backend required for Phase 1.
- **Data storage:** local JSON or SQLite; no external database service.

---

## 3. Phase 1 (MVP): Word/Sentence of the Day

### 3.1 User stories
- As a learner, I want to see one new Spanish word or sentence each day so I build a daily habit.
- As a learner, I want the English translation shown alongside (toggleable) so I can self-check.
- As a learner, I want to see past days' entries so I can review what I've already seen.

### 3.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-1 | App displays exactly one featured entry (word or sentence) per calendar day. |
| FR-2 | Entry rotation is deterministic — same entry shown all day, changes automatically at local midnight or a fixed cutoff. |
| FR-3 | Each entry shows: Spanish text, English translation (togglable/hidden by default), type (word/sentence), and optional difficulty tag. |
| FR-4 | User can browse a history list of previously featured entries. |
| FR-5 | Entries are seeded from a static dataset of hand-written entries (~150 at time of writing; ~30+ was the original launch minimum). |
| FR-6 | No entry repeats until the full set has been cycled through once. |

### 3.3 Data model (Phase 1 subset)
```
entries
  id
  spanish_text
  english_text
  type            // "word" | "sentence"
  source          // "manual" (only source in MVP)
  difficulty       // optional, 1-5
  hint             // contextual clue, must not contain the answer (see FR-11)
  date_featured    // date this entry was/will be shown
```

### 3.4 Non-functional requirements
- Fully static (HTML/JS or React build) — deployable with no server.
- Loads and displays today's entry in under 1 second on a typical connection.
- Entry data lives in a single JSON file, hand-editable without tooling.
- **Presentation quality:** the UI should feel considered, not utilitarian — a deliberate type scale, consistent spacing rhythm, visible focus states for keyboard use, and clear visual hierarchy between the featured entry and secondary controls. Must read well in both light and dark colour schemes. This is a quality bar, not a licence to add a framework or build step (see section 2 constraints).

### 3.5 Out of scope for Phase 1
- Auto-generated entries from articles (Phase 2).
- Audio pronunciation.
- Speech input of any kind (Phase 3).
- Personalized difficulty or spaced repetition.

### 3.6 MVP acceptance criteria
- [ ] Deployed, publicly reachable URL.
- [ ] Correct entry shown for the current date, verified across at least 3 different days without manual intervention.
- [ ] History view lists all past entries with dates.
- [ ] Zero recurring cost to run.

---

## 4. Phase 2: Writing Practice

### 4.1 User stories
- As a learner, I want to be shown a Spanish word or sentence and type the English translation, so I can practice recall in that direction.
- As a learner, I want to be shown an English word or sentence and type the Spanish translation, so I can practice the other direction.
- As a learner, I want immediate feedback on whether my answer was right, and to see the correct answer if I got it wrong.

### 4.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-7 | App can present a practice prompt drawn from any entry in `data/entries.json` (not limited to the current word of the day), showing either the Spanish text or the English text. |
| FR-8 | User can choose the practice direction (ES→EN or EN→ES) per prompt, or have it randomized. |
| FR-9 | User types an answer and submits it; the app compares it against the expected translation and shows correct/incorrect feedback plus the expected answer. |
| FR-10 | Answer checking is a simple string comparison (case-insensitive, leading/trailing whitespace trimmed) — no fuzzy matching, synonyms, or grammar grading, consistent with the MVP non-goal of "grammar grading." |
| FR-11 | User can reveal a hint for the current prompt. The hint is a hand-written contextual clue stored per entry (usage note, example, or register/gender cue) — it must help the learner recall the answer without containing the answer itself. Hints are hidden by default and reset when a new prompt is drawn. |

### 4.3 Data model additions
Adds one field to `entries`:
```
entries
  hint             // hand-written contextual clue, must not contain the answer
```
No persisted practice-attempt history in this phase.

### 4.4 Non-functional requirements
- Fully static, client-side only — no new dependencies, no backend, no API keys.
- Practice session state (current prompt/direction) does not need to persist across page reloads.

### 4.5 Out of scope for Phase 2
- Persisted practice-attempt history or scoring over time (would need storage — see open question in section 7).
- Fuzzy/synonym-aware answer checking or partial credit.
- Practicing against Phase 3 article content (Phase 2 only draws from `data/entries.json`).

### 4.6 Phase 2 acceptance criteria
- [ ] User can select or be assigned a practice direction (ES→EN or EN→ES).
- [ ] User can type an answer and submit it.
- [ ] App shows correct/incorrect feedback and the expected answer.
- [ ] User can reveal a per-entry hint that does not contain the answer.
- [ ] Works fully static/offline, zero recurring cost.

---

## 5. Phase 3 (Post-MVP): Bilingual Content Pulling

### 5.1 User stories
- As a learner, I want the app to pull in real Spanish articles so I'm exposed to natural language.
- As a learner, I want to translate content either EN→ES or ES→EN so I can read in whichever direction helps me learn.

### 5.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-12 | App periodically fetches articles from a configured set of free RSS feeds (Spanish-language sources). |
| FR-13 | Articles are translated using a free translation engine (e.g., LibreTranslate self-hosted, or Argos Translate offline). |
| FR-14 | User can view an article in Spanish, English, or side-by-side. |
| FR-15 | User can select unknown words/phrases from an article to add to the `entries` dataset for future word-of-day rotation (requires manual approval before saving). |

### 5.3 Data model additions
```
articles
  id
  url
  title_es
  title_en
  fetched_at
  translated       // bool
```

### 5.4 Non-functional requirements
- Translation must run on free infrastructure (self-hosted or offline) — no per-request paid API calls.
- Fetch job should be schedulable but can run manually for MVP-of-this-phase.

---

## 6. Phase 4 (Post-MVP): Speech Detection

### 6.1 User stories
- As a learner, I want to read a sentence aloud and see if I said it correctly.
- As a learner, I want a log of my speaking attempts so I can track improvement.

### 6.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-16 | App can capture spoken audio via the browser and transcribe it (Web Speech API `SpeechRecognition`). |
| FR-17 | App compares the transcript against the target sentence using basic string similarity (not full grammar grading). |
| FR-18 | App can read a target sentence aloud via TTS (`SpeechSynthesis`) so the user has a reference pronunciation. |
| FR-19 | Each attempt is logged with transcript, target, and a pass/fail or similarity score. |

### 6.3 Data model additions
```
speech_attempts
  id
  entry_id
  transcript
  correct          // bool or similarity score
  timestamp
```

### 6.4 Non-functional requirements
- No audio is sent to any paid or third-party server — transcription happens via the browser-native API only.
- Feature degrades gracefully (hidden or disabled) in browsers without Web Speech API support.

---

## 7. Tech stack summary

| Layer | Choice | Cost |
|---|---|---|
| Frontend | Static HTML/JS or React | Free |
| Hosting | Netlify / Vercel free tier | Free |
| Storage | JSON file (Phase 1) → SQLite (Phase 3+) | Free |
| Translation | LibreTranslate (self-hosted) or Argos Translate (offline) | Free |
| Content source | Free RSS feeds | Free |
| Speech-to-text / TTS | Browser Web Speech API | Free |

---

## 8. Open questions
- Which RSS sources to use for Spanish content (needs a short vetting pass for free/open feeds).
- Whether Phase 3 translation runs self-hosted (needs a place to host it) or fully offline via Argos in-browser (WASM) to avoid any server at all.
- Whether history/vocab log data should be per-browser (localStorage) or synced somewhere — affects whether a backend is ever needed at all.
- Whether Phase 2 writing-practice attempts should eventually be logged/scored over time (would turn "no persisted history" into a real requirement, and likely need `localStorage` at minimum) — deferred, not required for Phase 2's MVP.