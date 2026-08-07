import { formatDateISO } from './rotation.js';

// Renders a single entry into `container` in the shared card layout
// (Spanish text, toggleable translation, type/difficulty/date tags).
// Shared by app.js (today's entry) and history.js (stepper view).
export function renderEntryCard(container, entry, date) {
  container.innerHTML = '';

  const meta = document.createElement('div');
  meta.className = 'entry-meta';
  const typeTag = document.createElement('span');
  typeTag.className = 'tag';
  typeTag.textContent = entry.type;
  meta.appendChild(typeTag);
  if (entry.difficulty) {
    const diffTag = document.createElement('span');
    diffTag.className = 'tag';
    diffTag.textContent = `difficulty ${entry.difficulty}`;
    meta.appendChild(diffTag);
  }

  const dateTag = document.createElement('span');
  dateTag.className = 'tag';
  dateTag.textContent = formatDateISO(date);
  meta.appendChild(dateTag);

  const spanish = document.createElement('p');
  spanish.className = 'spanish-text';
  spanish.textContent = entry.spanish_text;

  const translation = document.createElement('p');
  translation.className = 'translation';
  translation.textContent = entry.english_text;
  translation.hidden = true;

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

  container.append(meta, spanish, translation, toggleBtn);
}
