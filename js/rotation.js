// Deterministic date-based entry rotation (FR-1, FR-2, FR-6).
//
// Rotation is a pure function of (date, entries.length): entryIndex =
// daysSinceEpoch(date) mod entries.length. Iterating the fixed-order array
// via modulo guarantees FR-6 (no repeat until the full set has cycled) as
// long as the entry count doesn't change mid-cycle.

// App launch date — "day 0" of rotation. See reports/change-requests.md for
// why this isn't an arbitrary earlier date.
export const EPOCH = new Date(2026, 7, 6); // 2026-08-06, local midnight

export function localDateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getDayIndex(date, epoch = EPOCH) {
  const d = localDateOnly(date);
  const e = localDateOnly(epoch);
  return Math.round((d.getTime() - e.getTime()) / MS_PER_DAY);
}

export function getEntryIndexForDate(date, entriesLength, epoch = EPOCH) {
  if (entriesLength <= 0) throw new Error('entriesLength must be positive');
  const dayIndex = getDayIndex(date, epoch);
  return ((dayIndex % entriesLength) + entriesLength) % entriesLength;
}

export function getEntryForDate(date, entries, epoch = EPOCH) {
  if (!entries || entries.length === 0) {
    throw new Error('No entries available');
  }
  const idx = getEntryIndexForDate(date, entries.length, epoch);
  return entries[idx];
}

export function formatDateISO(date) {
  const d = localDateOnly(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Inclusive range, most recent first. Used by the history view (FR-4) and
// is just re-derivation of getEntryForDate per day — no stored history.
export function getHistory(fromDate, toDate, entries, epoch = EPOCH) {
  const start = localDateOnly(fromDate);
  const end = localDateOnly(toDate);
  const result = [];
  for (let t = end.getTime(); t >= start.getTime(); t -= MS_PER_DAY) {
    const d = new Date(t);
    result.push({ date: d, entry: getEntryForDate(d, entries, epoch) });
  }
  return result;
}
