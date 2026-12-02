// SHIFTWORD boot: read ?seed=N and ?shot=..., build the board, and run either
// a staged screenshot scene or the live game loop. The live game is event
// driven — every keypress repaints — so there is no animation loop to stall.
import { BEST_KEY, SEED_DEFAULT } from './config.js';
import { createGame, submitGuess } from './state.js';
import { applyAction, keyToAction, ACTION_LETTER } from './input.js';
import { buildBoard, drawAll } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED_DEFAULT;

const gridEl = document.getElementById('grid');
const keyboardEl = document.getElementById('keyboard');
const bannerEl = document.getElementById('banner');
const messageEl = document.getElementById('message');
const endcardEl = document.getElementById('endcard');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('startbtn');

let game = createGame(seed);
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function els() {
  return {
    grid: gridEl, keyboard: keyboardEl, banner: bannerEl,
    message: messageEl, endcard: endcardEl, onAgain: newGame,
  };
}

function repaint() {
  drawAll(game, els());
}

function announce(text) {
  statusEl.textContent = text;
}

function newGame() {
  game = createGame(Math.floor(Math.random() * 4294967296));
  game.started = true;
  announce('New word. Six guesses — and it will shift after every one.');
  repaint();
}

function startGame() {
  game.started = true;
  startBtn.style.display = 'none';
  announce('Playing. Guess the 5-letter word — it shifts after every guess.');
  repaint();
}

/** One keypress (physical or on-screen): act, repaint, announce the result. */
function handleKey(key) {
  const action = keyToAction(key);
  if (!action) return;
  if (action.type === 'new') {
    // N starts a fresh game only once the round is over. Mid-round it is
    // simply the letter N — swallowing it here used to make every word
    // containing N untypeable, so it falls through to the letter path.
    if (game.over) { newGame(); return; }
    if (!game.started) { startGame(); return; }
    if (applyAction(game, { type: ACTION_LETTER, letter: 'N' }, submitGuess)) repaint();
    return;
  }
  if (!game.started) {
    if (action.type === 'submit' || action.type === 'letter') startGame();
    else return;
  }
  const before = game.guesses.length;
  const changed = applyAction(game, action, submitGuess);
  if (changed === 'new') { newGame(); return; }
  if (!changed) { repaint(); return; }
  if (game.guesses.length > before) {
    const last = game.guesses[game.guesses.length - 1];
    if (game.won) {
      announce(`You caught it! ${last} in ${game.guesses.length} guesses.`);
      if (game.guesses.length < best || best === 0) {
        best = game.guesses.length;
        saveBest(best);
      }
    } else if (game.over) {
      announce(`It slipped away. The final word was ${game.target}.`);
    } else {
      const mutation = game.mutations[game.mutations.length - 1];
      announce(mutation && !mutation.held
        ? `Mutation! Position ${mutation.pos + 1} shifted ${mutation.from} to ${mutation.to}.`
        : 'The word held steady.');
    }
  }
  repaint();
}

buildBoard(gridEl, keyboardEl, handleKey);
document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  handleKey(event.key);
});
startBtn.addEventListener('click', startGame);

if (shot) {
  // A staged screenshot scene: run the real rules forward, paint twice, and
  // signal readiness so the screenshot catches a settled frame.
  const screen = stageShot(shot, game);
  startBtn.style.display = 'none';
  if (screen === 'end') game.started = true;
  let painted = 0;
  (function paint() {
    repaint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  announce('SHIFTWORD. Press Start, then guess the 5-letter word. It shifts after every guess.');
  repaint();
}

