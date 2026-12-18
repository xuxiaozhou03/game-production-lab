# Game 001 — Classic 2048

A mobile-first 4×4 classic 2048 puzzle built with Phaser 4, TypeScript and Vite.

## Run

```bash
npm install
npm run dev
```

## Player flow

1. Boot initializes Phaser.
2. Preload prepares local game visuals.
3. The arcade title screen explains classic directional play and shows the best score.
4. Start Game enters the board.

Development-only fixtures such as `?fixture=swipe-left` bypass the title screen for deterministic browser acceptance tests. Fixtures and the read-only debug bridge are disabled in production.

## Controls and rules

- Touch or mouse: swipe the board up, down, left or right.
- Keyboard: arrow keys perform the same four directional moves.
- Tiles slide to the edge. Adjacent equal tiles merge once per swipe; a newly merged tile cannot merge again in that swipe.
- Every successful swipe spawns one new 2 (90%) or 4 (10%) tile if space remains.
- A swipe that changes nothing is ignored and does not spawn a tile.
- Merge score equals the resulting tile value. Best score persists across new games.
- Reaching 2048 wins. Game over occurs when the board is full and no adjacent equal pair remains.

## Verify

```bash
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
# Or run all gates in order:
npm run test:ci
```

CI runs TypeScript typecheck, deterministic gameplay unit tests, production build, and Playwright desktop Chromium + Pixel 7 touch-emulation tests. Pages deployment repeats these gates before publishing.

## Visual and interaction

- Classic high-contrast 2048 board and tile palette.
- Phaser canvas backing resolution follows device pixel ratio, capped at 3×.
- Portrait-first layout, safe-area padding, touch-action suppression and reduced-motion support.
- Merge, spawn and invalid/no-op feedback with optional synthesized audio.

## Architecture

- `src/game/logic.ts`: runtime-independent directional movement, merge-once-per-swipe rules, spawn, score, win and game-over predicates.
- `src/game/storage.ts`: best-score persistence.
- `src/main.ts`: Phaser Boot, Preload, Menu and Gameplay scenes; swipe/keyboard input, rendering, animation, audio and dev fixtures.
- `tests/logic.test.ts`: deterministic gameplay-rule tests.
- `tests/e2e/game.spec.ts`: Playwright player-input tests.

A future WeChat or Douyin build must implement platform-specific renderer/input/lifecycle/audio services using each official runtime. The Phaser browser bundle is not assumed to run directly in those runtimes.
