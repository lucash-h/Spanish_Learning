import { getHistory, formatDateISO, EPOCH } from './rotation.js';
import { renderStepper } from './stepper.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

function renderList(container, items) {
  container.innerHTML = '';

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

// `items` is ordered most-recent-first (as returned by getHistory).
const historyStepperOptions = {
  positionText: (index, count) => `${count - index} of ${count}`,
};

function renderHistory(container, items) {
  container.innerHTML = '';

  if (items.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-state';
    p.textContent = 'No history yet — check back tomorrow.';
    container.appendChild(p);
    return;
  }

  const viewToggle = document.createElement('button');
  viewToggle.type = 'button';
  viewToggle.className = 'view-toggle';

  const listView = document.createElement('div');
  const stepperView = document.createElement('div');
  stepperView.hidden = true;

  renderList(listView, items);

  let showingStepper = false;
  viewToggle.textContent = 'Cycle through entries';
  viewToggle.addEventListener('click', () => {
    showingStepper = !showingStepper;
    listView.hidden = showingStepper;
    stepperView.hidden = !showingStepper;
    viewToggle.textContent = showingStepper ? 'Back to list' : 'Cycle through entries';
    if (showingStepper && stepperView.childElementCount === 0) {
      renderStepper(stepperView, items, 0, historyStepperOptions);
    }
  });

  container.append(viewToggle, listView, stepperView);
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
