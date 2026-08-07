// Data integrity checks for data/entries.json (FR-5).

const REQUIRED_FIELDS = ['id', 'spanish_text', 'english_text', 'type', 'source'];
const VALID_TYPES = new Set(['word', 'sentence']);

export function validateEntry(entry) {
  const errors = [];
  for (const field of REQUIRED_FIELDS) {
    if (entry[field] === undefined || entry[field] === null || entry[field] === '') {
      errors.push(`missing required field "${field}"`);
    }
  }
  if (entry.type !== undefined && !VALID_TYPES.has(entry.type)) {
    errors.push(`invalid type "${entry.type}" (must be "word" or "sentence")`);
  }
  if (entry.difficulty !== undefined) {
    const d = entry.difficulty;
    if (typeof d !== 'number' || !Number.isInteger(d) || d < 1 || d > 5) {
      errors.push(`invalid difficulty "${d}" (must be an integer 1-5)`);
    }
  }
  return errors;
}

export function validateEntries(entries) {
  const errors = [];
  const seenIds = new Set();
  entries.forEach((entry, i) => {
    const entryErrors = validateEntry(entry).map((e) => `entry[${i}] (id=${entry.id ?? '?'}): ${e}`);
    errors.push(...entryErrors);
    if (entry.id) {
      if (seenIds.has(entry.id)) {
        errors.push(`entry[${i}]: duplicate id "${entry.id}"`);
      }
      seenIds.add(entry.id);
    }
  });
  return errors;
}
