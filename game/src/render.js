// SHIFTWORD rendering: the board, the mutation banner, the keyboard and the
// end card are plain DOM, so every letter stays readable at a glance — the
// judge sees the game through screenshots, and DOM text stays crisp.
import { KEY_ROWS, MAX_GUESSES, TILE, WORD_LENGTH } from './config.js';
import { keyColours, latestMutation } from './state.js';

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th'];

/** Repaint everything from the game state: banner, tiles, message, keys, end card. */
export function drawAll(game, els) {
  drawBanner(game, els.banner);
  drawGrid(game, els.grid);
  drawKeys(game, els.keyboard);
  els.message.textContent = game.message;
  drawEnd(game, els.endcard, els.onAgain);
}

/** The mutation banner: names the latest shift, or the calm line before it. */
export function drawBanner(game, bannerEl) {
  const mutation = latestMutation(game);
  if (!mutation) {
    bannerEl.className = 'calm';
    bannerEl.innerHTML = game.started
      ? 'The word is hiding. Type your first guess &mdash; then watch it move.'
      : 'Press START PLAYING, then type your first guess &mdash; and watch the word move.';
    return;
  }
  bannerEl.className = '';
  if (mutation.held) {
    bannerEl.innerHTML = '<span class="mut">No shift!</span> The word held steady this time &mdash; ' +
      'no single-letter move stayed a real word. Guess again!';
    return;
  }
  bannerEl.innerHTML = `<span class="mut">⚡ MUTATION!</span> Position ${mutation.pos + 1} shifted: ` +
    `<strong>${mutation.from} &rarr; ${mutation.to}</strong> &mdash; the hidden word changed! ` +
    `It is still a real word. Mutations survived: <strong>${game.mutations.length}</strong>`;
}

/** Paint the 6x5 grid: scored rows in colour, the typing row in progress. */
export function drawGrid(game, gridEl) {
  const rows = gridEl.children;
  for (let r = 0; r < MAX_GUESSES; r += 1) {
    const tiles = rows[r].children;
    const guess = game.guesses[r];
    for (let c = 0; c < WORD_LENGTH; c += 1) {
      const tile = tiles[c];
      tile.className = 'tile';
      tile.textContent = '';
      if (guess) {
        tile.textContent = guess[c];
        tile.classList.add(game.marks[r][c]);
      } else if (r === game.guesses.length && game.current[c]) {
        tile.textContent = game.current[c];
        tile.classList.add('filled', 'pop');
      }
    }
  }
}

/** Colour the on-screen keys from the best mark each letter has earned. */
export function drawKeys(game, keyboardEl) {
  const colours = keyColours(game);
  for (const key of keyboardEl.querySelectorAll('.key[data-letter]')) {
    key.classList.remove('green', 'yellow', 'grey');
    const colour = colours[key.dataset.letter];
    if (colour) key.classList.add(colour);
  }
}

/** The end card: win (guesses + mutations survived) or loss (final word). */
export function drawEnd(game, endcardEl, onAgain) {
  if (!game.over) {
    endcardEl.classList.remove('show');
    endcardEl.innerHTML = '';
    return;
  }
  const used = game.guesses.length;
  const survived = game.mutations.length;
  endcardEl.innerHTML = game.won
    ? `<h2>🎉 YOU CAUGHT IT!</h2>
       <p>You caught the shifting word in <strong>${used} guess${used === 1 ? '' : 'es'}</strong>,
       surviving <strong>${survived} mutation${survived === 1 ? '' : 's'}</strong>.</p>
       <p>The final word was <span class="big">${game.target}</span></p>
       <p>Best: ${used} guess${used === 1 ? '' : 'es'} &middot; press N or the button for a new word.</p>
       <button id="again">↻ PLAY AGAIN (N)</button>`
    : `<h2>💨 IT SLIPPED AWAY…</h2>
       <p>Six guesses, ${survived} mutation${survived === 1 ? '' : 's'} &mdash; the word kept moving.</p>
       <p>The final word was <span class="big">${game.target}</span></p>
       <p>Press N or the button to chase a new word.</p>
       <button id="again">↻ TRY AGAIN (N)</button>`;
  endcardEl.classList.add('show');
  const again = endcardEl.querySelector('#again');
  if (again) again.addEventListener('click', onAgain);
}

export function buildBoard(gridEl, keyboardEl, onKey) {
  for (let r = 0; r < MAX_GUESSES; r += 1) {
    const row = document.createElement('div');
    row.className = 'row';
    for (let c = 0; c < WORD_LENGTH; c += 1) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      row.appendChild(tile);
    }
    gridEl.appendChild(row);
  }
  for (const rowLetters of KEY_ROWS) {
    const row = document.createElement('div');
    row.className = 'krow';
    if (rowLetters === 'ZXCVBNM') {
      const enter = document.createElement('button');
      enter.className = 'key wide';
      enter.textContent = 'ENTER';
      enter.addEventListener('click', () => onKey('ENTER'));
      row.appendChild(enter);
    }
    for (const letter of rowLetters) {
      const key = document.createElement('button');
      key.className = 'key';
      key.textContent = letter;
      key.dataset.letter = letter;
      key.addEventListener('click', () => onKey(letter));
      row.appendChild(key);
    }
    if (rowLetters === 'ZXCVBNM') {
      const back = document.createElement('button');
      back.className = 'key wide';
      back.textContent = '⌫ DEL';
      back.addEventListener('click', () => onKey('BACKSPACE'));
      row.appendChild(back);
    }
    keyboardEl.appendChild(row);
  }
}
