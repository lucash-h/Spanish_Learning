import {
  WORD_LENGTH,
  MAX_GUESSES,
  KEYBOARD_ROWS,
  LETTER_STATES,
  scoreGuess,
  isCorrect,
  isValidGuess,
  buildWordSet,
  getPuzzleForDate,
  pickRandomWord,
  getKeyboardState,
  normalize,
} from './wordleLogic.js';

async function loadWords() {
  const res = await fetch('data/wordle-words.json');
  if (!res.ok) throw new Error(`Failed to load wordle-words.json: ${res.status}`);
  return res.json();
}

const state = {
  words: [],
  wordSet: null,
  answer: null,
  guesses: [],
  current: '',
  status: 'playing', // 'playing' | 'won' | 'lost'
  mode: 'daily',
};

const els = {};

function startGame(mode) {
  state.mode = mode;
  state.answer = mode === 'daily'
    ? getPuzzleForDate(new Date(), state.words)
    : pickRandomWord(state.words);
  state.guesses = [];
  state.current = '';
  state.status = 'playing';
  els.answer.hidden = true;
  els.answer.innerHTML = '';
  els.modeDaily.classList.toggle('active', mode === 'daily');
  els.modeRandom.classList.toggle('active', mode === 'random');
  setStatus(
    mode === 'daily'
      ? "Today's puzzle — guess the 5-letter Spanish word."
      : 'Random word — guess the 5-letter Spanish word.'
  );
  render();
}

function setStatus(text, kind = '') {
  els.status.textContent = text;
  els.status.className = `wordle-status ${kind}`.trim();
}

function render() {
  renderGrid();
  renderKeyboard();
}

function renderGrid() {
  els.grid.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement('div');
    row.className = 'wordle-row';

    const guess = state.guesses[r];
    const isCurrentRow = r === state.guesses.length && state.status === 'playing';
    const scores = guess ? scoreGuess(guess, state.answer.word) : null;

    for (let c = 0; c < WORD_LENGTH; c++) {
      const tile = document.createElement('div');
      tile.className = 'wordle-tile';

      if (guess) {
        tile.textContent = guess[c];
        tile.classList.add(scores[c]);
      } else if (isCurrentRow && c < state.current.length) {
        tile.textContent = state.current[c];
        tile.classList.add('filled');
      }
      row.appendChild(tile);
    }
    els.grid.appendChild(row);
  }
}

function renderKeyboard() {
  els.keyboard.innerHTML = '';
  const keyState = getKeyboardState(state.guesses, state.answer.word);

  KEYBOARD_ROWS.forEach((letters, i) => {
    const row = document.createElement('div');
    row.className = 'wordle-keyboard-row';

    if (i === KEYBOARD_ROWS.length - 1) {
      row.appendChild(makeKey('Enter', 'enter', true));
    }

    for (const letter of letters) {
      const key = makeKey(letter, letter, false);
      const s = keyState.get(normalize(letter));
      if (s) key.classList.add(s);
      row.appendChild(key);
    }

    if (i === KEYBOARD_ROWS.length - 1) {
      row.appendChild(makeKey('⌫', 'backspace', true));
    }
    els.keyboard.appendChild(row);
  });
}

function makeKey(label, value, wide) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `wordle-key${wide ? ' wide' : ''}`;
  btn.textContent = label;
  btn.dataset.key = value;
  btn.disabled = state.status !== 'playing';
  btn.addEventListener('click', () => handleKey(value));
  return btn;
}

function shakeCurrentRow() {
  const row = els.grid.children[state.guesses.length];
  if (!row) return;
  row.classList.add('invalid');
  setTimeout(() => row.classList.remove('invalid'), 320);
}

function handleKey(key) {
  if (state.status !== 'playing') return;

  if (key === 'backspace') {
    state.current = state.current.slice(0, -1);
    renderGrid();
    return;
  }

  if (key === 'enter') {
    submitGuess();
    return;
  }

  if (state.current.length < WORD_LENGTH && /^[a-zñáéíóúü]$/u.test(key)) {
    state.current += key;
    renderGrid();
  }
}

function submitGuess() {
  if (state.current.length !== WORD_LENGTH) {
    setStatus(`Needs ${WORD_LENGTH} letters.`);
    shakeCurrentRow();
    return;
  }

  if (!isValidGuess(state.current, state.wordSet)) {
    setStatus(`"${state.current}" isn't in this game's word list.`);
    shakeCurrentRow();
    return;
  }

  state.guesses.push(state.current);
  const won = isCorrect(state.current, state.answer.word);
  state.current = '';

  if (won) {
    state.status = 'won';
    setStatus(`¡Correcto! Solved in ${state.guesses.length}.`, 'won');
    revealAnswer();
  } else if (state.guesses.length >= MAX_GUESSES) {
    state.status = 'lost';
    setStatus('Out of guesses.', 'lost');
    revealAnswer();
  } else {
    setStatus(`${MAX_GUESSES - state.guesses.length} guesses left.`);
  }

  render();
}

// Always show the true spelling — the guess may have been typed without
// accents, and the correct form is the part worth learning.
function revealAnswer() {
  els.answer.hidden = false;
  els.answer.className = 'wordle-answer';
  els.answer.innerHTML = '';

  const word = document.createElement('p');
  word.className = 'answer-word';
  word.textContent = state.answer.word;

  const english = document.createElement('p');
  english.className = 'answer-english';
  english.textContent = state.answer.english;

  els.answer.append(word, english);
}

function handlePhysicalKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'Enter') {
    handleKey('enter');
  } else if (k === 'Backspace') {
    handleKey('backspace');
  } else if (k.length === 1 && /^[a-zA-ZñÑáéíóúüÁÉÍÓÚÜ]$/u.test(k)) {
    handleKey(k.toLowerCase());
  }
}

async function init() {
  els.grid = document.getElementById('wordle-grid');
  els.keyboard = document.getElementById('wordle-keyboard');
  els.status = document.getElementById('wordle-status');
  els.answer = document.getElementById('wordle-answer');

  try {
    state.words = await loadWords();
    state.wordSet = buildWordSet(state.words);

    els.modeDaily = document.getElementById('mode-daily');
    els.modeRandom = document.getElementById('mode-random');
    els.modeDaily.addEventListener('click', () => startGame('daily'));
    els.modeRandom.addEventListener('click', () => startGame('random'));
    document.addEventListener('keydown', handlePhysicalKey);

    startGame('daily');
  } catch (err) {
    setStatus(`Couldn't load the game: ${err.message}`, 'lost');
  }
}

init();
