// Pure logic for Phase 2 writing practice (FR-7, FR-8, FR-9, FR-10).
// No DOM here — kept separate from js/practice.js so it's directly
// unit-testable, matching the pattern used by js/rotation.js.

export const DIRECTIONS = ['es-to-en', 'en-to-es'];

// FR-10: exact match after trimming whitespace and lowercasing — no fuzzy
// matching, synonyms, or grammar grading.
export function checkAnswer(userAnswer, expected) {
  return userAnswer.trim().toLowerCase() === expected.trim().toLowerCase();
}

// `rng` is a () => number in [0, 1) function, injected so selection is
// deterministic in tests instead of depending on Math.random.
export function pickRandomEntry(entries, rng = Math.random) {
  if (!entries || entries.length === 0) {
    throw new Error('No entries available');
  }
  const index = Math.floor(rng() * entries.length);
  return entries[Math.min(index, entries.length - 1)];
}

export function pickDirection(rng = Math.random) {
  return rng() < 0.5 ? DIRECTIONS[0] : DIRECTIONS[1];
}

// Returns { prompt, expected } for a given entry + direction (FR-7, FR-9).
export function getPromptForEntry(entry, direction) {
  if (direction === 'es-to-en') {
    return { prompt: entry.spanish_text, expected: entry.english_text };
  }
  if (direction === 'en-to-es') {
    return { prompt: entry.english_text, expected: entry.spanish_text };
  }
  throw new Error(`Unknown direction: ${direction}`);
}
