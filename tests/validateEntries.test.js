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

test('missing hint is fine (optional field)', () => {
  const entry = validEntry();
  delete entry.hint;
  assert.deepEqual(validateEntry(entry), []);
});

test('a valid hint that gives nothing away has no errors', () => {
  const entry = validEntry({ hint: 'The most basic greeting.' });
  assert.deepEqual(validateEntry(entry), []);
});

test('blank hint is reported', () => {
  const entry = validEntry({ hint: '   ' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('hint must be a non-empty string')));
});

test('hint containing the english_text is reported (FR-11)', () => {
  const entry = validEntry({ hint: 'You say hello when you arrive.' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('english_text')));
});

test('hint containing the spanish_text is reported (FR-11)', () => {
  const entry = validEntry({ hint: 'Say hola to greet someone.' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('spanish_text')));
});

test('answer-leak check is case-insensitive', () => {
  const entry = validEntry({ hint: 'Just say HELLO.' });
  const errors = validateEntry(entry);
  assert.ok(errors.some((e) => e.includes('english_text')));
});

test('duplicate english_text is reported across the collection', () => {
  const entries = [
    validEntry({ id: 'a', spanish_text: 'el desafío' }),
    validEntry({ id: 'b', spanish_text: 'el reto' }),
  ];
  const errors = validateEntries(entries);
  assert.ok(errors.some((e) => e.includes('duplicate english_text')));
});

test('duplicate spanish_text is reported across the collection', () => {
  const entries = [
    validEntry({ id: 'a', english_text: 'hello' }),
    validEntry({ id: 'b', english_text: 'hi there' }),
  ];
  const errors = validateEntries(entries);
  assert.ok(errors.some((e) => e.includes('duplicate spanish_text')));
});
