import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkAnswer,
  pickRandomEntry,
  pickDirection,
  getPromptForEntry,
  DIRECTIONS,
} from '../js/practiceLogic.js';

function makeEntries(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `e${i}`,
    spanish_text: `palabra${i}`,
    english_text: `word${i}`,
    type: 'word',
    source: 'manual',
  }));
}

function constantRng(value) {
  return () => value;
}

test('checkAnswer: exact match', () => {
  assert.equal(checkAnswer('hola', 'hola'), true);
});

test('checkAnswer: case-insensitive', () => {
  assert.equal(checkAnswer('Hola', 'hola'), true);
  assert.equal(checkAnswer('HOLA', 'hola'), true);
});

test('checkAnswer: ignores leading/trailing whitespace', () => {
  assert.equal(checkAnswer('  hola  ', 'hola'), true);
  assert.equal(checkAnswer('hola', '  hola  '), true);
});

test('checkAnswer: mismatched text fails', () => {
  assert.equal(checkAnswer('hols', 'hola'), false);
  assert.equal(checkAnswer('hola ya', 'hola'), false);
});

test('checkAnswer: empty input never matches a non-empty expected answer', () => {
  assert.equal(checkAnswer('', 'hola'), false);
  assert.equal(checkAnswer('   ', 'hola'), false);
});

test('pickRandomEntry: rng near 0 picks the first entry', () => {
  const entries = makeEntries(5);
  const entry = pickRandomEntry(entries, constantRng(0));
  assert.equal(entry.id, 'e0');
});

test('pickRandomEntry: rng just under 1 picks the last entry', () => {
  const entries = makeEntries(5);
  const entry = pickRandomEntry(entries, constantRng(0.999999));
  assert.equal(entry.id, 'e4');
});

test('pickRandomEntry: rng in the middle picks a middle entry', () => {
  const entries = makeEntries(5);
  const entry = pickRandomEntry(entries, constantRng(0.5));
  assert.equal(entry.id, 'e2');
});

test('pickDirection: rng below 0.5 picks es-to-en, at/above picks en-to-es', () => {
  assert.equal(pickDirection(constantRng(0)), DIRECTIONS[0]);
  assert.equal(pickDirection(constantRng(0.49)), DIRECTIONS[0]);
  assert.equal(pickDirection(constantRng(0.5)), DIRECTIONS[1]);
  assert.equal(pickDirection(constantRng(0.99)), DIRECTIONS[1]);
});

test('getPromptForEntry: es-to-en shows Spanish, expects English', () => {
  const entry = { spanish_text: 'hola', english_text: 'hello' };
  const { prompt, expected } = getPromptForEntry(entry, 'es-to-en');
  assert.equal(prompt, 'hola');
  assert.equal(expected, 'hello');
});

test('getPromptForEntry: en-to-es shows English, expects Spanish', () => {
  const entry = { spanish_text: 'hola', english_text: 'hello' };
  const { prompt, expected } = getPromptForEntry(entry, 'en-to-es');
  assert.equal(prompt, 'hello');
  assert.equal(expected, 'hola');
});

test('getPromptForEntry: unknown direction throws', () => {
  const entry = { spanish_text: 'hola', english_text: 'hello' };
  assert.throws(() => getPromptForEntry(entry, 'bogus'));
});
