// SHIFTWORD screenshot scenes: ?shot=start|play|end stages a real game state
// through the game's own rules, so each screenshot is an honest render of
// code that a player could reach — no compositing, no faked tiles.
import { SHOT_GUESSES } from './config.js';
import { submitGuess } from './state.js';

/**
 * Type a whole word into the game and submit it, letter by letter, the way a
 * player would. Guesses that are not in the list are skipped silently.
 */
export function playWord(game, word) {
  game.current = '';
  for (const letter of word) game.current += letter;
  submitGuess(game);
}

/**
 * Stage the named scene on a fresh game and return which screen to draw:
 * start shows the title/how-to-play, play shows a mid-game board with the
 * mutation banner lit, end shows a finished game (win or loss).
 */
export function stageShot(name, game) {
  game.started = true;
  if (name === 'play') {
    for (const word of SHOT_GUESSES.slice(0, 3)) {
      if (game.over) break;
      playWord(game, word);
    }
    game.current = 'SHI';
    return 'play';
  }
  if (name === 'end') {
    for (const word of SHOT_GUESSES.slice(0, 4)) {
      if (game.over) break;
      playWord(game, word);
    }
    if (!game.over) playWord(game, game.target);
    return game.over ? 'end' : 'play';
  }
  return 'start';
}
