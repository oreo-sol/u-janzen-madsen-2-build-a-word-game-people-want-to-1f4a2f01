// SHIFTWORD input: physical keyboard and the on-screen keys feed the same
// three actions — type a letter, erase one, submit the guess.
import { WORD_LENGTH } from './config.js';

export const ACTION_LETTER = 'letter';
export const ACTION_ERASE = 'erase';
export const ACTION_SUBMIT = 'submit';
export const ACTION_NEW = 'new';

/**
 * Turn a key name (a letter, ENTER, BACKSPACE or N) into one action object,
 * or null for keys the game ignores. The on-screen keyboard calls this with
 * the same names, so mouse and keyboard play identically.
 */
export function keyToAction(key) {
  // Physical keyboards report 'Enter'/'Backspace' (capitalised), while the
  // on-screen keys pass 'ENTER'/'BACKSPACE': accept both, or Enter and
  // Backspace silently do nothing on a real keyboard.
  if (key === 'ENTER' || key === 'Enter') return { type: ACTION_SUBMIT };
  if (key === 'BACKSPACE' || key === 'Backspace') return { type: ACTION_ERASE };
  if (key === 'N' || key === 'n') return { type: ACTION_NEW };
  if (/^[a-zA-Z]$/.test(key)) return { type: ACTION_LETTER, letter: key.toUpperCase() };
  return null;
}

/** Apply one action to the game; returns true when the board changed. */
export function applyAction(game, action, submit) {
  if (!action) return false;
  if (action.type === ACTION_NEW) return 'new';
  if (game.over || !game.started) return false;
  if (action.type === ACTION_LETTER) {
    if (game.current.length >= WORD_LENGTH) return false;
    game.current += action.letter;
    return true;
  }
  if (action.type === ACTION_ERASE) {
    if (game.current.length === 0) return false;
    game.current = game.current.slice(0, -1);
    return true;
  }
  if (action.type === ACTION_SUBMIT) return submit(game);
  return false;
}
