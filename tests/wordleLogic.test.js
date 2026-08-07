import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  normalize,
  scoreGuess,
  isCorrect,
  isValidGuess,
  buildWordSet,
  getPuzzleForDate,
  pickRandomWord,
  getKeyboardState,
  WORD_LENGTH,
  LETTER_STATES,
} from '../js/wordleLogic.js';

const { CORRECT, PRESENT, ABSENT } = LETTER_STATES;

const here = dirname(fileURLToPath(import.meta.url));
const words = JSON.parse(readFileSync(join(here, '..', 'data', 'wordle-words.json'), 'utf8'));

test('normalize: strips vowel accents', () => {
  assert.equal(normalize('avión'), 'avion');
  assert.equal(normalize('lápiz'), 'lapiz');
  assert.equal(normalize('vacío'), 'vacio');
});

test('normalize: folds ñ to n so a non-Spanish keyboard is not blocked', () => {
  assert.equal(normalize('otoño'), 'otono');
  assert.equal(normalize('señor'), 'senor');
});

test('normalize: lowercases', () => {
  assert.equal(normalize('PERRO'), 'perro');
});

test('normalize: never changes letter count', () => {
  for (const { word } of words) {
    assert.equal(
      normalize(word).length,
      [...word].length,
      `${word} changed length under normalize`
    );
  }
});

test('scoreGuess: all correct', () => {
  assert.deepEqual(scoreGuess('perro', 'perro'), [CORRECT, CORRECT, CORRECT, CORRECT, CORRECT]);
});

test('scoreGuess: all absent', () => {
  // "mudez" and "claro" share no letters
  assert.deepEqual(scoreGuess('mudez', 'claro'), [ABSENT, ABSENT, ABSENT, ABSENT, ABSENT]);
});

test('scoreGuess: present but misplaced', () => {
  // answer "campo", guess "monte": m present, o present, n/t/e absent
  const r = scoreGuess('monte', 'campo');
  assert.equal(r[0], PRESENT); // m
  assert.equal(r[1], PRESENT); // o
  assert.equal(r[2], ABSENT); // n
  assert.equal(r[3], ABSENT); // t
  assert.equal(r[4], ABSENT); // e
});

// The classic failure mode: a naive one-pass scorer marks BOTH l's present
// even though the answer contains only one.
test('scoreGuess: duplicate letters in guess, single in answer', () => {
  // answer "salud" has one l. guess "lleno": first l has no home, second l
  // is also not positional -> exactly one of them may be PRESENT.
  const r = scoreGuess('lleno', 'salud');
  const lStates = [r[0], r[1]];
  const presentCount = lStates.filter((s) => s === PRESENT).length;
  assert.equal(presentCount, 1, 'only one l should be marked present');
});

test('scoreGuess: exact position wins over earlier duplicate', () => {
  // answer "calle" (two l's), guess "llave"
  // l l a v e  vs  c a l l e
  // pos4 e == e -> CORRECT. The two l's map onto the answer's two l's.
  const r = scoreGuess('llave', 'calle');
  assert.equal(r[4], CORRECT); // e
  assert.equal(r[0], PRESENT); // l
  assert.equal(r[1], PRESENT); // l
  assert.equal(r[2], PRESENT); // a
  assert.equal(r[3], ABSENT); // v
});

test('scoreGuess: duplicate in answer, single in guess', () => {
  // answer "perro" (two r's), guess "carne":
  // the r at index 2 lands exactly on one of them, e is present elsewhere.
  const r = scoreGuess('carne', 'perro');
  assert.equal(r[2], CORRECT); // r, exact position
  assert.equal(r[4], PRESENT); // e
  assert.equal(r[0], ABSENT); // c
  assert.equal(r[1], ABSENT); // a
  assert.equal(r[3], ABSENT); // n
});

test('scoreGuess: accent-insensitive against an accented answer', () => {
  assert.deepEqual(scoreGuess('avion', 'avión'), [CORRECT, CORRECT, CORRECT, CORRECT, CORRECT]);
  assert.deepEqual(scoreGuess('otono', 'otoño'), [CORRECT, CORRECT, CORRECT, CORRECT, CORRECT]);
});

test('scoreGuess: mismatched lengths throw', () => {
  assert.throws(() => scoreGuess('abc', 'abcde'));
});

test('isCorrect: accent- and case-insensitive', () => {
  assert.equal(isCorrect('AVION', 'avión'), true);
  assert.equal(isCorrect('otoño', 'otono'), true);
  assert.equal(isCorrect('perro', 'campo'), false);
});

test('isValidGuess: only accepts words in the list, at the right length', () => {
  const set = buildWordSet(words);
  assert.equal(isValidGuess('perro', set), true);
  assert.equal(isValidGuess('avion', set), true, 'unaccented spelling should be accepted');
  assert.equal(isValidGuess('zzzzz', set), false);
  assert.equal(isValidGuess('abc', set), false, 'wrong length');
});

test('getPuzzleForDate: deterministic for a given date', () => {
  const epoch = new Date(2026, 0, 1);
  const d = new Date(2026, 2, 15);
  assert.equal(
    getPuzzleForDate(d, words, epoch).word,
    getPuzzleForDate(new Date(2026, 2, 15), words, epoch).word
  );
});

test('getPuzzleForDate: changes at the day boundary', () => {
  const epoch = new Date(2026, 0, 1);
  const a = getPuzzleForDate(new Date(2026, 0, 1), words, epoch).word;
  const b = getPuzzleForDate(new Date(2026, 0, 2), words, epoch).word;
  assert.notEqual(a, b);
});

test('getPuzzleForDate: no repeat until the full list has cycled', () => {
  const epoch = new Date(2026, 0, 1);
  const seen = new Set();
  for (let i = 0; i < words.length; i++) {
    const d = new Date(epoch.getTime() + i * 86400000);
    const w = getPuzzleForDate(d, words, epoch).word;
    assert.equal(seen.has(w), false, `${w} repeated within one cycle`);
    seen.add(w);
  }
  assert.equal(seen.size, words.length);
});

test('pickRandomWord: deterministic with an injected rng', () => {
  assert.equal(pickRandomWord(words, () => 0).word, words[0].word);
  assert.equal(pickRandomWord(words, () => 0.999999).word, words[words.length - 1].word);
});

test('getKeyboardState: correct is never downgraded by a later guess', () => {
  // Guess 1 puts p in its exact spot (CORRECT). Guess 2 has p elsewhere, which
  // scores only PRESENT — the keyboard must keep the stronger CORRECT.
  const state = getKeyboardState(['perro', 'campo'], 'perro');
  assert.equal(scoreGuess('campo', 'perro')[3], PRESENT, 'precondition: p is only present here');
  assert.equal(state.get('p'), CORRECT);
});

test('getKeyboardState: tracks absent letters', () => {
  const state = getKeyboardState(['plaza'], 'perro');
  assert.equal(state.get('z'), ABSENT);
});

// --- data integrity for the word list ---

test('word list: every word is exactly WORD_LENGTH letters', () => {
  for (const { word } of words) {
    assert.equal([...word].length, WORD_LENGTH, `"${word}" is not ${WORD_LENGTH} letters`);
  }
});

test('word list: every entry has a non-empty english translation', () => {
  for (const entry of words) {
    assert.equal(typeof entry.english, 'string');
    assert.ok(entry.english.trim().length > 0, `"${entry.word}" has no translation`);
  }
});

test('word list: no duplicates once normalized', () => {
  const seen = new Set();
  for (const { word } of words) {
    const n = normalize(word);
    assert.equal(seen.has(n), false, `"${word}" duplicates an existing word`);
    seen.add(n);
  }
});

test('word list: only letters a-z plus ñ and accented vowels', () => {
  for (const { word } of words) {
    assert.match(word, /^[a-zñáéíóúü]+$/u, `"${word}" has unexpected characters`);
  }
});

test('word list: is large enough to be worth playing', () => {
  assert.ok(words.length >= 60, `only ${words.length} words`);
});
