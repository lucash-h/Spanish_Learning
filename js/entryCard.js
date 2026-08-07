import { formatDateISO } from './rotation.js';

// Difficulty rendered as filled/empty pips rather than "difficulty 3" —
// faster to read at a glance and less visually noisy than a text tag.
export function renderDifficulty(level) {
  const wrap = document.createElement('span');
  wrap.className = 'difficulty';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', `Difficulty ${level} of 5`);
  for (let i = 1; i <= 5; i++) {
    const pip = document.createElement('span');
    pip.className = i <= level ? 'pip filled' : 'pip';
    wrap.appendChild(pip);
  }
  return wrap;
}

// Renders a single entry into `container` in the shared card layout
// (Spanish text, toggleable translation, type/difficulty/date tags, and an
// optional hint). Shared by app.js (today's entry + "browse other words"
// stepper) and history.js (history stepper view). `date` is optional —
// entries browsed outside of the date-rotation context have no associated
// date, so the date tag is omitted when it's not passed.
export function renderEntryCard(container, entry, date) {
  container.innerHTML = '';

  const meta = document.createElement('div');
  meta.className = 'entry-meta';

  const typeTag = document.createElement('span');
  typeTag.className = 'tag';
  typeTag.textContent = entry.type;
  meta.appendChild(typeTag);

  if (date) {
    const dateTag = document.createElement('span');
    dateTag.className = 'tag';
    dateTag.textContent = formatDateISO(date);
    meta.appendChild(dateTag);
  }

  if (entry.difficulty) {
    meta.appendChild(renderDifficulty(entry.difficulty));
  }

  const spanish = document.createElement('p');
  spanish.className = 'spanish-text';
  spanish.textContent = entry.spanish_text;

  const translation = document.createElement('p');
  translation.className = 'translation';
  translation.textContent = entry.english_text;
  translation.hidden = true;

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.textContent = 'Show translation';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.addEventListener('click', () => {
    const nowHidden = !translation.hidden;
    translation.hidden = nowHidden;
    toggleBtn.textContent = nowHidden ? 'Show translation' : 'Hide translation';
    toggleBtn.setAttribute('aria-expanded', String(!nowHidden));
  });
  actions.appendChild(toggleBtn);

  container.append(meta, spanish, translation, actions);

  // The hint is useful outside practice too, as a nudge before revealing
  // the translation outright.
  if (entry.hint) {
    const details = document.createElement('details');
    details.className = 'entry-hint';
    const summary = document.createElement('summary');
    summary.textContent = 'Hint';
    const hintText = document.createElement('p');
    hintText.textContent = entry.hint;
    details.append(summary, hintText);
    container.appendChild(details);
  }
}
