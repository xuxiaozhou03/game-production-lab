# Game 001 — Number Merge

A mobile-first 4×4 drag-and-drop number merge puzzle. This is **not** the classic directional-slide 2048 mechanic.

## Gameplay

- Drag one numbered tile to any empty cell to move it.
- Drag it onto an equal-valued tile anywhere on the board to merge them into double the value.
- Different values cannot merge; invalid drops do not change score or spawn tiles.
- Every successful move or merge spawns one new tile (2: 90%, 4: 10%) when a free cell exists.
- A merge adds the resulting value to the score.
- Reaching 2048 ends the run and requires starting a new game. There is no Continue action.
- Best score is stored locally; the current run is not persisted.

## Run locally

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

## Verify

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright runs desktop Chromium and Pixel 7 mobile emulation projects. The E2E fixtures are development-server-only and are not enabled in production builds.

## Controls and accessibility

- Touch or mouse: drag a tile to its destination; tiles travel smoothly, merge with a springy glow, and newly spawned tiles pop in.
- Merges animate the score and show a floating +value reward; the 2048 victory panel has a dedicated celebration entrance.
- Keyboard: focus a cell, press Enter to select its tile, use arrow keys to focus a destination, then press Enter.
- Tap/click: select a tile, then tap/click a destination.
- The 4×4 board exposes accessible grid-cell semantics and stable test selectors.

## Architecture

- `src/game/logic.ts`: pure board state, drag/drop validation, spawning, scoring, win and game-over predicates.
- `src/game/storage.ts`: safe best-score persistence.
- `src/main.ts`: DOM board rendering, pointer/touch/mouse/keyboard input, HUD and test-only fixtures.
- `src/style.css`: responsive portrait-first layout, drag feedback, tile states and terminal overlay.
- `tests/logic.test.ts`: deterministic pure-rule tests.
- `tests/e2e/game.spec.ts`: Playwright tests that perform real browser pointer/keyboard gestures and assert visible state.

## Technical decision

The board is implemented with native DOM/CSS rather than Phaser Canvas. For this 4×4 interaction puzzle, native grid cells provide reliable touch hit-testing, keyboard focus, accessible names, and direct Playwright observability without maintaining a second synchronized accessibility board. The existing Phaser dependency was therefore removed instead of shipping unused engine code. Vite, TypeScript, Vitest and Playwright remain.

## Scope

No accounts, ads, payments, online leaderboard, multiplayer, campaign or third-party art/audio. The current build uses procedural CSS tile visuals.
