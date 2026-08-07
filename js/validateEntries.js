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
  if (entry.hint !== undefined) {
    if (typeof entry.hint !== 'string' || entry.hint.trim() === '') {
      errors.push('hint must be a non-empty string when present');
    } else {
      // FR-11: a hint helps recall the answer, it must not give it away.
      const hint = entry.hint.toLowerCase();
      for (const field of ['spanish_text', 'english_text']) {
        const answer = entry[field];
        if (typeof answer === 'string' && answer !== '' && hint.includes(answer.toLowerCase())) {
          errors.push(`hint contains the ${field} ("${answer}"), which gives the answer away`);
        }
      }
    }
  }
  return errors;
}

export function validateEntries(entries) {
  const errors = [];
  const seenIds = new Set();
  // Duplicate texts would make practice unfair: two entries sharing an
  // english_text give the EN->ES prompt two valid answers, but FR-10's exact
  // match only accepts one of them.
  const seenSpanish = new Map();
  const seenEnglish = new Map();

  entries.forEach((entry, i) => {
    const entryErrors = validateEntry(entry).map((e) => `entry[${i}] (id=${entry.id ?? '?'}): ${e}`);
    errors.push(...entryErrors);

    if (entry.id) {
      if (seenIds.has(entry.id)) {
        errors.push(`entry[${i}]: duplicate id "${entry.id}"`);
      }
      seenIds.add(entry.id);
    }

    for (const [field, seen] of [['spanish_text', seenSpanish], ['english_text', seenEnglish]]) {
      const value = entry[field];
      if (typeof value !== 'string' || value === '') continue;
      const key = value.toLowerCase();
      if (seen.has(key)) {
        errors.push(`entry[${i}] (id=${entry.id ?? '?'}): duplicate ${field} "${value}" (also id=${seen.get(key)})`);
      } else {
        seen.set(key, entry.id ?? '?');
      }
    }
  });
  return errors;
}
