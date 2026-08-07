import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateEntry, validateEntries } from '../js/validateEntries.js';

function validEntry(overrides = {}) {
  return {
    id: 'e1',
    spanish_text: 'hola',
    english_text: 'hello',
    type: 'word',
    source: 'manual',
    difficulty: 1,
    ...overrides,
  };
}

test('valid entry has no errors', () => {
  assert.deepEqual(validateEntry(validEntry()), []);
});

test('missing required field is reported', () => {
  const entry = validEntry({ english_text: '' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('english_text')));
});

test('invalid type is reported', () => {
  const entry = validEntry({ type: 'phrase' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('invalid type')));
});

test('out-of-range difficulty is reported', () => {
  const entry = validEntry({ difficulty: 9 });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('difficulty')));
});

test('missing difficulty is fine (optional field)', () => {
  const entry = validEntry();
  delete entry.difficulty;
  assert.deepEqual(validateEntry(entry), []);
});

test('duplicate ids are reported across the collection', () => {
  const entries = [validEntry({ id: 'dup' }), validEntry({ id: 'dup' })];
  const errors = validateEntries(entries);
  assert.ok(errors.some((e) => e.includes('duplicate id')));
});
