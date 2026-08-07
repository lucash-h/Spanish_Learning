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

test('entries have no duplicate spanish_text (sanity, not a hard FR)', () => {
  const seen = new Set();
  const dupes = [];
  for (const entry of entries) {
    if (seen.has(entry.spanish_text)) dupes.push(entry.spanish_text);
    seen.add(entry.spanish_text);
  }
  assert.deepEqual(dupes, []);
});
