# Spanish Learning App — MVP Requirements

## 1. Overview

A free, self-built Spanish learning app centered on three features: a daily word/sentence highlight, bilingual (EN↔ES) content ingestion, and speech practice. The MVP scope covers only Feature 1 (Word/Sentence of the Day), with Features 2 and 3 defined here for planning but built in later phases.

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
| FR-5 | Entries are seeded from a static dataset (~30+ hand-written entries at launch). |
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
  date_featured    // date this entry was/will be shown
```

### 3.4 Non-functional requirements
- Fully static (HTML/JS or React build) — deployable with no server.
- Loads and displays today's entry in under 1 second on a typical connection.
- Entry data lives in a single JSON file, hand-editable without tooling.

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

## 4. Phase 2 (Post-MVP): Bilingual Content Pulling

### 4.1 User stories
- As a learner, I want the app to pull in real Spanish articles so I'm exposed to natural language.
- As a learner, I want to translate content either EN→ES or ES→EN so I can read in whichever direction helps me learn.

### 4.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-7 | App periodically fetches articles from a configured set of free RSS feeds (Spanish-language sources). |
| FR-8 | Articles are translated using a free translation engine (e.g., LibreTranslate self-hosted, or Argos Translate offline). |
| FR-9 | User can view an article in Spanish, English, or side-by-side. |
| FR-10 | User can select unknown words/phrases from an article to add to the `entries` dataset for future word-of-day rotation (requires manual approval before saving). |

### 4.3 Data model additions
```
articles
  id
  url
  title_es
  title_en
  fetched_at
  translated       // bool
```

### 4.4 Non-functional requirements
- Translation must run on free infrastructure (self-hosted or offline) — no per-request paid API calls.
- Fetch job should be schedulable but can run manually for MVP-of-this-phase.

---

## 5. Phase 3 (Post-MVP): Speech Detection

### 5.1 User stories
- As a learner, I want to read a sentence aloud and see if I said it correctly.
- As a learner, I want a log of my speaking attempts so I can track improvement.

### 5.2 Functional requirements
| ID | Requirement |
|----|-------------|
| FR-11 | App can capture spoken audio via the browser and transcribe it (Web Speech API `SpeechRecognition`). |
| FR-12 | App compares the transcript against the target sentence using basic string similarity (not full grammar grading). |
| FR-13 | App can read a target sentence aloud via TTS (`SpeechSynthesis`) so the user has a reference pronunciation. |
| FR-14 | Each attempt is logged with transcript, target, and a pass/fail or similarity score. |

### 5.3 Data model additions
```
speech_attempts
  id
  entry_id
  transcript
  correct          // bool or similarity score
  timestamp
```

### 5.4 Non-functional requirements
- No audio is sent to any paid or third-party server — transcription happens via the browser-native API only.
- Feature degrades gracefully (hidden or disabled) in browsers without Web Speech API support.

---

## 6. Tech stack summary

| Layer | Choice | Cost |
|---|---|---|
| Frontend | Static HTML/JS or React | Free |
| Hosting | Netlify / Vercel free tier | Free |
| Storage | JSON file (Phase 1) → SQLite (Phase 2+) | Free |
| Translation | LibreTranslate (self-hosted) or Argos Translate (offline) | Free |
| Content source | Free RSS feeds | Free |
| Speech-to-text / TTS | Browser Web Speech API | Free |

---

## 7. Open questions
- Which RSS sources to use for Spanish content (needs a short vetting pass for free/open feeds).
- Whether Phase 2 translation runs self-hosted (needs a place to host it) or fully offline via Argos in-browser (WASM) to avoid any server at all.
- Whether history/vocab log data should be per-browser (localStorage) or synced somewhere — affects whether a backend is ever needed at all.