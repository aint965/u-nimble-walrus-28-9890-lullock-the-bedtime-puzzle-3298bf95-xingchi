# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock](https://img.shields.io/badge/game-Lullock-indigo)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![No network](https://img.shields.io/badge/network-none-blue)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Lullock is a calm bedtime puzzle for one slow session. A moon-dial wheel
turns at a gentle pace; the player drags it (or uses the arrow keys) to
settle six glowing star pieces into their crescent sockets. Each settled
star dims the night a little further and quiets the soft ambient hum a
little more. When the last star is home, the session closes on a short
breathing cue — a slow circle breathing in and out — and a quiet
good-night line. No score, no timer, no fail state, no fast action.

## How to open it

Serve `game/` and open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Everything is static files under `game/` — no build step, no network
requests, no external assets. The art is drawn in code on a canvas, and
the ambient sound is a WebAudio pad generated live (it starts on your
first interaction, and a mute toggle sits at the top right).

## The bounty

Built for [Lullock on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
