import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateEntries } from '../js/validateEntries.js';

const entriesPath = fileURLToPath(new URL('../data/entries.json', import.meta.url));
const entries = JSON.parse(readFileSync(entriesPath, 'utf8'));

test('seed file has at least 30 entries (FR-5)', () => {
  assert.ok(entries.length >= 30, `expected >= 30 entries, got ${entries.length}`);
});

test('every entry in the seed file passes validation', () => {
  const errors = validateEntries(entries);
  assert.deepEqual(errors, []);
});

// Duplicate texts are a practice-correctness problem, not just untidiness:
// two entries sharing an english_text give the EN->ES prompt two valid
// answers while FR-10's exact match accepts only one.
for (const field of ['spanish_text', 'english_text']) {
  test(`entries have no duplicate ${field}`, () => {
    const seen = new Set();
    const dupes = [];
    for (const entry of entries) {
      const key = entry[field].toLowerCase();
      if (seen.has(key)) dupes.push(entry[field]);
      seen.add(key);
    }
    assert.deepEqual(dupes, []);
  });
}

test('every entry has a non-empty hint (FR-11)', () => {
  const missing = entries.filter((e) => typeof e.hint !== 'string' || e.hint.trim() === '');
  assert.deepEqual(missing.map((e) => e.id), []);
});

test('no hint gives away its own answer (FR-11)', () => {
  const leaking = entries.filter((e) => {
    const hint = e.hint.toLowerCase();
    return hint.includes(e.spanish_text.toLowerCase())
      || hint.includes(e.english_text.toLowerCase());
  });
  assert.deepEqual(leaking.map((e) => e.id), []);
});

test('seed file covers the full difficulty range 1-5', () => {
  const levels = new Set(entries.map((e) => e.difficulty));
  for (const level of [1, 2, 3, 4, 5]) {
    assert.ok(levels.has(level), `no entries at difficulty ${level}`);
  }
});

test('seed file contains both words and sentences', () => {
  const types = new Set(entries.map((e) => e.type));
  assert.ok(types.has('word'));
  assert.ok(types.has('sentence'));
});
