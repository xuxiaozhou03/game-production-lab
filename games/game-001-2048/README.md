# Game 001 — Number Merge

A touch-first 4×4 drag-and-drop merge puzzle built as a Phaser 4 arcade-style mini-game, not a DOM grid or classic directional-slide 2048 clone.

## Run

```bash
npm install
npm run dev
```

## Player flow

1. Boot initializes the Phaser runtime.
2. Preload loads the local game visuals and displays actual loader progress.
3. The arcade title screen introduces the merge mechanic and shows the best score.
4. Start Game enters the full-screen puzzle scene.

The development-only `?fixture=merge` and other fixtures bypass the title screen so automated interaction tests can begin from a deterministic board.

## Verify

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright covers the title-to-game flow, canvas interactions in desktop Chromium, narrow mobile layout, and Pixel 7 mobile emulation with a native touch drag.

## Controls

- Touch or mouse: drag one numbered tile to any empty cell to move it, or onto an equal-valued tile anywhere to merge.
- Keyboard: use arrow keys to move the cursor, Enter to select/place, and Escape to cancel.
- Every successful move or merge spawns one tile when an empty cell remains.
- Reaching 2048 ends the run. Start a new game to play again; there is no Continue action.

## Game feel

- Floating arcade title tiles and a dedicated start screen.
- Animated spawn pop, drag pickup scale, valid/invalid destination outline, invalid-drop return pulse, and merge ring/particle burst with a floating MERGE callout.
- Short synthesized pickup, move, merge and invalid-drop tones through Web Audio; audio failure never blocks play.
- Respects reduced-motion preference for decorative and merge effects.

## Architecture

- `src/game/logic.ts`: runtime-independent board state, tile identity, drag/drop rules, spawn, score, victory and game-over predicates.
- `src/game/storage.ts`: best-score persistence only.
- `src/main.ts`: Phaser Boot, Preload, Menu and Gameplay scenes; canvas rendering, pointer drag, keyboard alternative, animation, audio and development-only fixtures.
- `src/style.css`: full-screen game canvas, safe-area and touch behavior.
- `tests/logic.test.ts`: deterministic game-rule tests.
- `tests/e2e/game.spec.ts`: Playwright tests for scene flow and real canvas interaction.

A future WeChat or Douyin build must implement runtime-specific renderer/input/platform services with that platform's supported APIs while reusing game rules and data where practical. The Phaser browser bundle is not claimed to run directly in those runtimes.
