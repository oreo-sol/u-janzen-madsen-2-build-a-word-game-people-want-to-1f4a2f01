# u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oreo-sol/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/oreo-sol/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## SHIFTWORD — the word that won't sit still

A 5-letter word-guessing game with one fresh twist: **after every guess, the
hidden word mutates**. One letter in a spot you haven't locked green yet
changes, and the result is still a real word from the game's own 500+ word
list. Green letters are locked and never move. You have 6 guesses to catch the
word before it slips away.

Every guess scores green / yellow / grey like a classic word grid, and every
mutation is announced in a banner above the board — "Position 3 shifted:
A → E — the hidden word changed!" — so yesterday's yellow may be today's grey.
Win screen shows guesses used and mutations survived; the lose screen reveals
the final word.

Play it with your physical keyboard or the on-screen keyboard (mouse or tap).
`?seed=N` replays a deterministic game; `?shot=start|play|end` stages the
title, mid-game, and end screens from the game's own rules for screenshots.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No install, no network, no build step — `game/` is plain static files.

## Files

- `game/index.html` — the page: how-to-play panel, board, keyboard, end card
- `game/src/config.js` — settings, keyboard rows, shot guesses
- `game/src/words.js` — the game's own 500+ word list
- `game/src/state.js` — hidden word, scoring, and the mutation
- `game/src/input.js` — physical + on-screen keyboard
- `game/src/render.js` — board, banner, keyboard, end card
- `game/src/shots.js` — the `?shot=` scenes, played by the real rules
- `game/src/main.js` — boot
- `main.ts` — hands `game/` + `screenshots/` in as the entry
- `serve.ts` — local static server
- `shots.json` — the three screenshot scenes

## Referral

Built with [make.fun](https://make.fun) — referral code `xs5f8xt5`.
