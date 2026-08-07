import { checkAnswer, pickRandomEntry, pickDirection, getPromptForEntry } from './practiceLogic.js';

async function loadEntries() {
  const res = await fetch('data/entries.json');
  if (!res.ok) throw new Error(`Failed to load entries.json: ${res.status}`);
  return res.json();
}

function getSelectedDirectionMode() {
  const checked = document.querySelector('input[name="direction"]:checked');
  return checked ? checked.value : 'es-to-en';
}

function resolveDirection(mode) {
  return mode === 'random' ? pickDirection() : mode;
}

function directionLabel(direction) {
  return direction === 'es-to-en' ? 'Spanish → English' : 'English → Spanish';
}

function renderPrompt(container, entries) {
  const entry = pickRandomEntry(entries);
  const direction = resolveDirection(getSelectedDirectionMode());
  const { prompt, expected } = getPromptForEntry(entry, direction);

  container.innerHTML = '';

  const meta = document.createElement('div');
  meta.className = 'entry-meta';
  const directionTag = document.createElement('span');
  directionTag.className = 'tag';
  directionTag.textContent = directionLabel(direction);
  meta.appendChild(directionTag);
  const typeTag = document.createElement('span');
  typeTag.className = 'tag';
  typeTag.textContent = entry.type;
  meta.appendChild(typeTag);

  const promptEl = document.createElement('p');
  promptEl.className = 'spanish-text';
  promptEl.textContent = prompt;

  const form = document.createElement('form');
  form.className = 'practice-form';

  const input = document.createElement('input');
  input.type = 'text';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-label', 'Your translation');
  input.placeholder = 'Type the translation…';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.textContent = 'Check';

  form.append(input, submitBtn);

  const feedback = document.createElement('p');
  feedback.className = 'practice-feedback';
  feedback.hidden = true;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.textContent = 'Next word';
  nextBtn.hidden = true;
  nextBtn.addEventListener('click', () => renderPrompt(container, entries));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const correct = checkAnswer(input.value, expected);
    feedback.hidden = false;
    feedback.textContent = correct
      ? 'Correct!'
      : `Not quite — expected: "${expected}"`;
    feedback.className = `practice-feedback ${correct ? 'correct' : 'incorrect'}`;
    input.disabled = true;
    submitBtn.disabled = true;
    nextBtn.hidden = false;
  });

  container.append(meta, promptEl, form, feedback, nextBtn);
  input.focus();
}

async function init() {
  const container = document.getElementById('practice-card');
  try {
    const entries = await loadEntries();
    renderPrompt(container, entries);

    for (const radio of document.querySelectorAll('input[name="direction"]')) {
      radio.addEventListener('change', () => renderPrompt(container, entries));
    }
  } catch (err) {
    container.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error-state';
    p.textContent = `Couldn't load practice prompt: ${err.message}`;
    container.appendChild(p);
  }
}

init();
