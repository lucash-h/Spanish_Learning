import { getEntryForDate, getEntryIndexForDate } from './rotation.js';
import { renderEntryCard } from './entryCard.js';
import { renderStepper } from './stepper.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

// "Browse other words" wraps around the full entry set (not date-bound),
// starting from today's featured entry, for a learner who wants more than
// just the one word of the day.
const browseStepperOptions = {
  leftLabel: '← Previous',
  leftDelta: -1,
  rightLabel: 'Next →',
  rightDelta: 1,
  wrap: true,
};

function initBrowse(entries, startIndex) {
  const toggle = document.getElementById('browse-toggle');
  const stepperView = document.getElementById('browse-stepper');
  const items = entries.map((entry) => ({ entry }));

  let showing = false;
  toggle.addEventListener('click', () => {
    showing = !showing;
    stepperView.hidden = !showing;
    toggle.textContent = showing ? 'Hide other words' : 'Browse other words';
    if (showing && stepperView.childElementCount === 0) {
      renderStepper(stepperView, items, startIndex, browseStepperOptions);
    }
  });
}

async function init() {
  const container = document.getElementById('entry-card');
  try {
    const entries = await loadEntries();
    const today = new Date();
    const entry = getEntryForDate(today, entries);
    renderEntryCard(container, entry, today);
    initBrowse(entries, getEntryIndexForDate(today, entries.length));
  } catch (err) {
    container.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error-state';
    p.textContent = `Couldn't load today's entry: ${err.message}`;
    container.appendChild(p);
  }
}

init();
