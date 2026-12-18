# Game 001 — Acceptance Criteria and Playwright Plan

> Status: Acceptance plan aligned to the frozen drag-and-drop GDD v1.1; Phaser canvas interaction implementation in progress.
> Date: 2026-12-18
> Source of truth: docs/GDD_GAME_001_2048.md

## 1. Test principles

- Test from the player's perspective through the rendered game.
- Playwright must perform actual pointer/touch drag gestures on the Phaser canvas; do not call internal reducers to simulate player actions.
- Assert visible game state through a development-only read-only debug bridge while the gesture itself remains a real canvas interaction.
- Keep deterministic rule tests in Vitest and player-input tests in Playwright.
- Development fixtures must be disabled in production builds.

## 2. Player-facing acceptance

1. New game starts with exactly two tiles on a 4×4 board; values follow the 90/10 spawn distribution.
2. Dragging one tile to any empty cell moves only that tile, preserves its identity/value, leaves other tiles in place, and spawns exactly one new tile if a free cell remains.
3. Dragging a tile onto an equal-valued tile anywhere on the board merges once, doubles the value at the destination, clears the source, adds the result value to score, and spawns one tile if possible.
4. Different-valued targets, same-cell drops, empty sources, cancelled gestures, and drops outside the board are rejected without score or spawn changes.
5. No automatic chain merges occur.
6. Reaching 2048 ends the run immediately, displays final score, blocks further actions, and offers New Game only.
7. Game over occurs only when all 16 cells are occupied and all values are unique. Any equal pair anywhere keeps the board playable.
8. New Game resets current score and terminal state while preserving best score.
9. Mobile portrait viewports, safe areas, narrow screens and resize changes keep the complete game board and essential controls usable without horizontal overflow.
10. Touch is primary. Keyboard users can move a cursor, select a source, choose a destination, confirm, and cancel.

## 3. Automated coverage

- Vitest: legal move, non-adjacent merge, invalid drops, spawn probability, score, terminal states, full-board uniqueness rule, stable tile IDs and best-score behavior.
- Playwright: real canvas drag for merge and rejection; desktop Chromium and Pixel 7 mobile emulation; narrow viewport fit.
- Production bundle must not expose deterministic fixtures or the debug bridge.
- GitHub Actions must run typecheck, unit tests, production build and Playwright tests.

## 4. Known design reachability constraint

With 2/4-only spawning, doubling-only merges and terminal victory at 2048, only ten distinct tile values can occur before victory. A full board of 16 unique values is therefore unreachable in a normal run. The frozen generic game-over predicate remains implemented and unit-tested; changing the rule requires a separately approved GDD revision.
