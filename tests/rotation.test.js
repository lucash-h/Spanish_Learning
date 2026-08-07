import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getEntryForDate, getEntryIndexForDate, getDayIndex, getHistory, formatDateISO } from '../js/rotation.js';

const EPOCH = new Date(2026, 0, 1); // 2026-01-01, arbitrary fixture epoch

function makeEntries(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `e${i}`,
    spanish_text: `word${i}`,
    english_text: `translation${i}`,
    type: 'word',
    source: 'manual',
  }));
}

test('deterministic for a given date', () => {
  const entries = makeEntries(5);
  const date = new Date(2026, 2, 15);
  const a = getEntryForDate(date, entries, EPOCH);
  const b = getEntryForDate(new Date(2026, 2, 15), entries, EPOCH);
  assert.equal(a.id, b.id);
});

test('entry is the same at any time of day (date-only, not time-of-day)', () => {
  const entries = makeEntries(5);
  const morning = new Date(2026, 2, 15, 6, 0, 0);
  const night = new Date(2026, 2, 15, 23, 59, 59);
  assert.equal(
    getEntryForDate(morning, entries, EPOCH).id,
    getEntryForDate(night, entries, EPOCH).id
  );
});

test('changes at the day boundary', () => {
  const entries = makeEntries(3);
  const day0 = getEntryForDate(new Date(2026, 0, 1), entries, EPOCH);
  const day1 = getEntryForDate(new Date(2026, 0, 2), entries, EPOCH);
  assert.notEqual(day0.id, day1.id);
});

test('no repeats until the full set has cycled, then repeats', () => {
  const entries = makeEntries(7);
  const seen = new Set();
  for (let i = 0; i < entries.length; i++) {
    const date = new Date(EPOCH.getTime() + i * 86400000);
    const entry = getEntryForDate(date, entries, EPOCH);
    assert.equal(seen.has(entry.id), false, `entry ${entry.id} repeated within one cycle`);
    seen.add(entry.id);
  }
  assert.equal(seen.size, entries.length);

  const nextCycleDate = new Date(EPOCH.getTime() + entries.length * 86400000);
  const wrapped = getEntryForDate(nextCycleDate, entries, EPOCH);
  const first = getEntryForDate(EPOCH, entries, EPOCH);
  assert.equal(wrapped.id, first.id);
});

test('dates before the epoch resolve to a valid wrapped index', () => {
  const entries = makeEntries(5);
  const before = new Date(EPOCH.getTime() - 3 * 86400000);
  const idx = getEntryIndexForDate(before, entries.length, EPOCH);
  assert.ok(idx >= 0 && idx < entries.length);
});

test('getDayIndex is 0 at the epoch and increments by 1 per day', () => {
  assert.equal(getDayIndex(EPOCH, EPOCH), 0);
  assert.equal(getDayIndex(new Date(2026, 0, 2), EPOCH), 1);
  assert.equal(getDayIndex(new Date(2025, 11, 31), EPOCH), -1);
});

test('getHistory returns one entry per day, most recent first, matching getEntryForDate', () => {
  const entries = makeEntries(4);
  const from = new Date(2026, 0, 1);
  const to = new Date(2026, 0, 5);
  const history = getHistory(from, to, entries, EPOCH);

  assert.equal(history.length, 5);
  assert.equal(formatDateISO(history[0].date), '2026-01-05');
  assert.equal(formatDateISO(history[4].date), '2026-01-01');

  for (const { date, entry } of history) {
    assert.equal(entry.id, getEntryForDate(date, entries, EPOCH).id);
  }
});
