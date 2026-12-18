# Game 001 — Number Merge

A touch-first 4×4 drag-and-drop merge puzzle implemented as a Phaser 4 game, not a DOM grid or classic directional-slide 2048 clone.

## Run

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

Playwright runs canvas interaction tests in desktop Chromium and Pixel 7 mobile emulation. Development-only fixtures use query parameters such as ?fixture=merge and are excluded from production behavior.

## Controls

- Touch or mouse: drag one numbered tile to any empty cell to move it, or onto an equal-valued tile anywhere to merge.
- Keyboard: use arrow keys to move the cursor, Enter to select/place, and Escape to cancel.
- Every successful move or merge spawns one tile when an empty cell remains.
- Reaching 2048 ends the run. Start a new game to play again; there is no Continue action.

## Architecture

- src/game/logic.ts: runtime-independent board state, tile identity, drag/drop rules, spawn, score, victory and game-over predicates.
- src/game/storage.ts: best-score persistence only.
- src/main.ts: Phaser scene, canvas rendering, pointer drag, keyboard alternative, animation, HUD and development-only fixtures.
- src/style.css: full-screen game canvas, safe-area and touch behavior.
- tests/logic.test.ts: deterministic game-rule tests.
- tests/e2e/game.spec.ts: Playwright tests that drag tiles through the rendered Phaser canvas.

A future WeChat or Douyin build must implement runtime-specific renderer/input/platform services with that platform's supported APIs while reusing game rules and data where practical.
