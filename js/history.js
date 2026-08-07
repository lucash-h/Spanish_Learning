import { getHistory, formatDateISO, EPOCH } from './rotation.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

function renderHistory(container, items) {
  container.innerHTML = '';

  if (items.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-state';
    p.textContent = 'No history yet — check back tomorrow.';
    container.appendChild(p);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'history-list';

  for (const { date, entry } of items) {
    const li = document.createElement('li');
    li.className = 'history-item';

    const dateEl = document.createElement('div');
    dateEl.className = 'history-date';
    dateEl.textContent = formatDateISO(date);

    const spanish = document.createElement('div');
    spanish.className = 'history-spanish';
    spanish.textContent = entry.spanish_text;

    const english = document.createElement('div');
    english.className = 'history-english';
    english.textContent = entry.english_text;

    li.append(dateEl, spanish, english);
    list.appendChild(li);
  }

  container.appendChild(list);
}

async function init() {
  const container = document.getElementById('history-container');
  try {
    const entries = await loadEntries();
    const today = new Date();
    const items = getHistory(EPOCH, today, entries);
    renderHistory(container, items);
  } catch (err) {
    container.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error-state';
    p.textContent = `Couldn't load history: ${err.message}`;
    container.appendChild(p);
  }
}

init();
