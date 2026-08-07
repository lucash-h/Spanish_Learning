import { getEntryForDate, formatDateISO } from './rotation.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

function renderEntry(container, entry, date) {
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

async function init() {
  const container = document.getElementById('entry-card');
  try {
    const entries = await loadEntries();
    const today = new Date();
    const entry = getEntryForDate(today, entries);
    renderEntry(container, entry, today);
  } catch (err) {
    container.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error-state';
    p.textContent = `Couldn't load today's entry: ${err.message}`;
    container.appendChild(p);
  }
}

init();
