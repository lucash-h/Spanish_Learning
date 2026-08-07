import { renderEntryCard } from './entryCard.js';

// Generic one-at-a-time stepper over `items` (array of { entry, date? }).
// Shared by history.js (bounded, most-recent-first) and app.js's
// "browse other words" view (wraps around the full entry set).
export function renderStepper(container, items, index, options = {}) {
  const {
    // Left button: label + the index delta it applies (+1 or -1).
    leftLabel = '← Older',
    leftDelta = 1,
    // Right button: label + the index delta it applies (+1 or -1).
    rightLabel = 'Newer →',
    rightDelta = -1,
    positionText = (i, count) => `${i + 1} of ${count}`,
    wrap = false,
  } = options;

  container.innerHTML = '';
  const count = items.length;

  const nav = document.createElement('div');
  nav.className = 'stepper-nav';

  const move = (delta) => {
    const raw = index + delta;
    return wrap ? ((raw % count) + count) % count : raw;
  };
  const inBounds = (delta) => wrap || (index + delta >= 0 && index + delta <= count - 1);

  const leftBtn = document.createElement('button');
  leftBtn.type = 'button';
  leftBtn.textContent = leftLabel;
  leftBtn.disabled = !inBounds(leftDelta);
  leftBtn.addEventListener('click', () => renderStepper(container, items, move(leftDelta), options));

  const position = document.createElement('span');
  position.className = 'stepper-position';
  position.textContent = positionText(index, count);

  const rightBtn = document.createElement('button');
  rightBtn.type = 'button';
  rightBtn.textContent = rightLabel;
  rightBtn.disabled = !inBounds(rightDelta);
  rightBtn.addEventListener('click', () => renderStepper(container, items, move(rightDelta), options));

  nav.append(leftBtn, position, rightBtn);

  const card = document.createElement('div');
  card.className = 'card stepper-card';
  const { entry, date } = items[index];
  renderEntryCard(card, entry, date);

  container.append(nav, card);
}
