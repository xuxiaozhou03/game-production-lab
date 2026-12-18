# Game 001 — Number Merge (2048)

A browser-based 4×4 number-merging puzzle built as the first end-to-end production workflow experiment in Game Production Lab.

## Status

First implementation committed. Automated CI and human playtesting are pending.

## Run locally

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## Verify

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The browser smoke tests use Playwright and Chromium.

## Controls

- Arrow keys or WASD: move all tiles.
- Mobile: swipe on the board.
- Restart: start a fresh board.
- Continue: keep playing after reaching 2048.

## Architecture

- `src/game/logic.ts`: pure board rules and deterministic move/spawn functions.
- `src/game/storage.ts`: validated local save and best-score persistence.
- `src/main.ts`: Phaser rendering, browser input and HUD integration.
- `src/style.css`: responsive page layout and accessible controls.
- `tests/`: unit tests and Playwright browser smoke tests.

## Scope boundaries

No account system, ads, payments, online leaderboard, multiplayer, level campaign or copied third-party art/audio. This first version uses procedural tile rendering.
