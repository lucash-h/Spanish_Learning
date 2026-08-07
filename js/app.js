import { getEntryForDate } from './rotation.js';
import { renderEntryCard } from './entryCard.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

async function init() {
  const container = document.getElementById('entry-card');
  try {
    const entries = await loadEntries();
    const today = new Date();
    const entry = getEntryForDate(today, entries);
    renderEntryCard(container, entry, today);
  } catch (err) {
    container.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error-state';
    p.textContent = `Couldn't load today's entry: ${err.message}`;
    container.appendChild(p);
  }
}

init();
