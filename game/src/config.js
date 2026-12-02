// SHIFTWORD settings: one small word game, six guesses, one mutating word.
// Every number the game tunes lives here so the other files stay readable.
export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const BEST_KEY = 'shiftword-best';
export const SEED_DEFAULT = 7;

/** Colours for the three feedback states, shared by the board and the keyboard. */
export const TILE = {
  green: '#3d9b4f',
  yellow: '#d9a521',
  grey: '#9aa3ad',
  empty: '#fffdf4',
  typing: '#e8eef7',
};

/** The three on-screen keyboard rows, in QWERTY order. */
export const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** Guess words the ?shot=play and ?shot=end scenes type, in order. All four
 *  are in the word list, so the staged scenes play by the real rules. */
export const SHOT_GUESSES = ['CRANE', 'PLANT', 'LIGHT', 'MUSIC'];
