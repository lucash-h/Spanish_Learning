// Pure logic for the Spanish word-guessing game.
// No DOM here — kept separate from js/wordle.js so it's directly
// unit-testable, matching the pattern used by rotation.js/practiceLogic.js.

import { getEntryIndexForDate } from './rotation.js';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

// Letters offered by the on-screen keyboard. "ñ" is included because it is a
// distinct letter in Spanish and is awkward to type on a non-Spanish keyboard;
// accented vowels are deliberately absent since normalization makes them
// unnecessary to type (see normalize below).
export const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

// Matching is accent-insensitive: "avion" is accepted for "avión". Vowel
// accents never change a word's letter count, so length is preserved.
//
// "ñ" is also folded to "n". Strictly it is its own letter in Spanish, but
// requiring it would block anyone without a Spanish keyboard layout, so it is
// accepted either way — the true spelling is always shown when the puzzle
// ends, which is where the learning happens.
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export const LETTER_STATES = { CORRECT: 'correct', PRESENT: 'present', ABSENT: 'absent' };

// Classic Wordle scoring, two passes so repeated letters are handled right:
// exact positions are claimed first, then remaining letters are matched
// against what is actually left over in the answer. A single pass would
// wrongly mark a duplicate letter "present" when the answer only holds one.
export function scoreGuess(guess, answer) {
  const g = normalize(guess);
  const a = normalize(answer);
  if (g.length !== a.length) {
    throw new Error(`Guess and answer must be the same length (${g.length} vs ${a.length})`);
  }

  const result = new Array(g.length).fill(LETTER_STATES.ABSENT);
  const remaining = new Map();

  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) {
      result[i] = LETTER_STATES.CORRECT;
    } else {
      remaining.set(a[i], (remaining.get(a[i]) ?? 0) + 1);
    }
  }

  for (let i = 0; i < g.length; i++) {
    if (result[i] === LETTER_STATES.CORRECT) continue;
    const left = remaining.get(g[i]) ?? 0;
    if (left > 0) {
      result[i] = LETTER_STATES.PRESENT;
      remaining.set(g[i], left - 1);
    }
  }

  return result;
}

export function isCorrect(guess, answer) {
  return normalize(guess) === normalize(answer);
}

export function isValidGuess(guess, wordSet) {
  const g = normalize(guess);
  if (g.length !== WORD_LENGTH) return false;
  return wordSet.has(g);
}

export function buildWordSet(words) {
  return new Set(words.map((w) => normalize(w.word)));
}

// Daily puzzle selection deliberately reuses rotation.js rather than growing a
// second date -> item mechanism, so the daily word and the daily puzzle can't
// drift apart. Same epoch, same modulo, different list.
export function getPuzzleForDate(date, words, epoch) {
  if (!words || words.length === 0) throw new Error('No words available');
  const index = epoch === undefined
    ? getEntryIndexForDate(date, words.length)
    : getEntryIndexForDate(date, words.length, epoch);
  return words[index];
}

export function pickRandomWord(words, rng = Math.random) {
  if (!words || words.length === 0) throw new Error('No words available');
  const index = Math.floor(rng() * words.length);
  return words[Math.min(index, words.length - 1)];
}

// Best-known state per letter across all guesses so far, for colouring the
// on-screen keyboard. correct > present > absent — a letter already shown
// green must never be downgraded by a later guess.
const RANK = { [LETTER_STATES.ABSENT]: 0, [LETTER_STATES.PRESENT]: 1, [LETTER_STATES.CORRECT]: 2 };

export function getKeyboardState(guesses, answer) {
  const state = new Map();
  for (const guess of guesses) {
    const scores = scoreGuess(guess, answer);
    const g = normalize(guess);
    for (let i = 0; i < g.length; i++) {
      const prev = state.get(g[i]);
      if (prev === undefined || RANK[scores[i]] > RANK[prev]) {
        state.set(g[i], scores[i]);
      }
    }
  }
  return state;
}
