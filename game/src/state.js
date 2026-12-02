// SHIFTWORD state: the hidden word, the guesses so far, and the mutation that
// makes this game different — after every guess the word itself shifts.
import { MAX_GUESSES, WORD_LENGTH } from './config.js';
import { WORDS } from './words.js';

export const WORD_SET = new Set(WORDS);

/** Tiny deterministic random source so ?seed=N replays the same game. */
export function createRng(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of the list's words with the seeded random source. */
export function pickTarget(rng) {
  return WORDS[Math.floor(rng() * WORDS.length)];
}

/**
 * The words a game may hide: only words with at least one one-letter
 * neighbour in the list, so the twist can actually fire. The full list stays
 * guessable — this only narrows what the game picks as its target.
 */
export function playableTargets() {
  return WORDS.filter((w) => mutationOptions(w).length > 0);
}

/**
 * Score a guess against the target, Wordle-style: green for a right letter in
 * the right place, yellow for a right letter in the wrong place, grey otherwise.
 * Repeated letters are scored against the target's remaining letters only.
 */
export function scoreGuess(guess, target) {
  const marks = Array(WORD_LENGTH).fill('grey');
  const left = [];
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === target[i]) marks[i] = 'green';
    else left.push(target[i]);
  }
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (marks[i] !== 'green') {
      const at = left.indexOf(guess[i]);
      if (at !== -1) { marks[i] = 'yellow'; left.splice(at, 1); }
    }
  }
  return marks;
}

/**
 * Every one-letter change of `word` that still lands on a word in the list.
 * The mutation index is computed on the fly from the list itself, so a shift
 * can never produce a non-word.
 */
export function mutationOptions(word) {
  const options = [];
  for (let pos = 0; pos < WORD_LENGTH; pos += 1) {
    for (let code = 65; code <= 90; code += 1) {
      const letter = String.fromCharCode(code);
      if (letter === word[pos]) continue;
      const candidate = word.slice(0, pos) + letter + word.slice(pos + 1);
      if (WORD_SET.has(candidate)) options.push({ pos, letter, word: candidate });
    }
  }
  return options;
}

/** A fresh game: pick a target that can actually shift, empty the board. */
export function createGame(seed) {
  const rng = createRng(seed);
  const targets = playableTargets();
  const game = {
    seed,
    rng,
    target: targets[Math.floor(rng() * targets.length)],
    prevTarget: null,
    history: [],
    guesses: [],
    marks: [],
    mutations: [],
    current: '',
    over: false,
    won: false,
    message: '',
    started: false,
  };
  return game;
}

/**
 * Submit the current 5-letter guess. Returns false (with a message) when the
 * guess is not a word in the list. On a valid guess the tiles are scored, and
 * unless the guess wins, the hidden word MUTATES: one letter in a position the
 * player has not locked green yet changes to another real word. Green
 * positions never move.
 */
export function submitGuess(game) {
  const guess = game.current;
  if (guess.length !== WORD_LENGTH) { game.message = 'Type 5 letters first.'; return false; }
  if (!WORD_SET.has(guess)) { game.message = `"${guess}" is not in the word list.`; return false; }
  const marks = scoreGuess(guess, game.target);
  game.guesses.push(guess);
  game.marks.push(marks);
  game.current = '';
  game.message = '';
  if (guess === game.target) {
    game.over = true;
    game.won = true;
    return true;
  }
  if (game.guesses.length >= MAX_GUESSES) {
    game.over = true;
    game.won = false;
    return true;
  }
  mutateTarget(game, marks);
  return true;
}

/**
 * Shift the hidden word once. Only positions that are not green in the latest
 * guess may change, and the new word must be in the list. The mutation is
 * recorded so the banner can name exactly what changed.
 */
export function mutateTarget(game, marks) {
  const locked = new Set();
  for (let i = 0; i < WORD_LENGTH; i += 1) if (marks[i] === 'green') locked.add(i);
  const options = mutationOptions(game.target).filter((o) => !locked.has(o.pos));
  if (options.length === 0) {
    game.mutations.push({ pos: -1, from: '', to: '', word: game.target, held: true });
    return;
  }
  // Never mutate back to a word it was in the last few turns when another
  // move exists: MAJOR -> MAYOR -> MAJOR every guess is not a twist, it is a loop.
  const forward = options.filter((o) => !game.history.includes(o.word));
  const pool = forward.length > 0 ? forward : options;
  // Prefer moves to a word with many onward moves of its own: a hub keeps the
  // word wandering instead of ping-ponging between one lonely pair.
  const degrees = pool.map((o) => mutationOptions(o.word).length);
  const bestDegree = Math.max(...degrees);
  const hubs = pool.filter((o, i) => degrees[i] >= bestDegree - 1);
  const choice = hubs[Math.floor(game.rng() * hubs.length)];
  game.mutations.push({
    pos: choice.pos,
    from: game.target[choice.pos],
    to: choice.letter,
    word: choice.word,
    held: false,
  });
  game.prevTarget = game.target;
  game.history.push(game.target);
  if (game.history.length > 3) game.history.shift();
  game.target = choice.word;
}

/** The latest mutation, for the banner; null before the first guess. */
export function latestMutation(game) {
  return game.mutations.length === 0 ? null : game.mutations[game.mutations.length - 1];
}

/** Best letter colour for each key, from all guesses so far (green wins). */
export function keyColours(game) {
  const colours = {};
  const rank = { grey: 0, yellow: 1, green: 2 };
  for (let g = 0; g < game.guesses.length; g += 1) {
    for (let i = 0; i < WORD_LENGTH; i += 1) {
      const letter = game.guesses[g][i];
      const mark = game.marks[g][i];
      if (!colours[letter] || rank[mark] > rank[colours[letter]]) colours[letter] = mark;
    }
  }
  return colours;
}

