# Game 001 — Classic 2048 Acceptance Criteria

> Status: v1.2 — directional-swipe gameplay is the active specification.
> The former arbitrary tile drag-and-drop specification is superseded.

## Player rules

- 4×4 board; a new game starts with two tiles, each spawned as 2 (90%) or 4 (10%).
- The player swipes the board up, down, left or right. Keyboard arrow keys are an equivalent accessibility input.
- Every tile slides as far as possible in the chosen direction.
- Equal adjacent tiles combine once per swipe into a tile with double value. A tile created by a merge cannot merge again during that same swipe.
- Each successful swipe spawns exactly one new 2/4 tile when an empty cell remains.
- A swipe that does not change the board is a no-op: no spawn, score change or move count increment.
- Score increases by the value of each merged result. Best score persists across restarts.
- Reaching 2048 wins and ends the run. Game over occurs when the board is full and no adjacent equal pair exists.
- Restart creates a fresh board and resets current score while preserving best score.

## Automated unit-test gate (Vitest)

- Initial board shape and exactly two initial tiles.
- 2/4 spawn probability boundaries using deterministic RNG.
- All four movement directions and compaction to the movement edge.
- Pair merge and score gain.
- Four equal tiles produce two merges, never one chain merge.
- No-op swipe does not spawn or score.
- Unequal tiles never merge.
- Win at 2048 blocks subsequent moves.
- Full-board game-over requires no legal adjacent merge.
- Best score is preserved and updated.

## Browser gameplay gate (Playwright)

Tests must use player-facing input on the Phaser canvas or keyboard; the debug bridge is read-only and may inspect state but must never execute moves.

- Title screen appears before a new run; Start enters a board with two tiles.
- Actual pointer swipe merges a deterministic pair and updates score.
- Each arrow key invokes its matching directional move.
- No-op direction leaves board, score and move count unchanged.
- 320px-wide mobile viewport has no horizontal overflow and canvas backing resolution tracks device pixel ratio.
- Pixel 7 emulation sends a real touch swipe and verifies the visible game state through the read-only bridge.
- Desktop Chromium and mobile Pixel 7 projects both run in CI.

## Required pull-request quality gates

1. TypeScript typecheck.
2. Vitest gameplay rules.
3. Production build.
4. Playwright desktop gameplay.
5. Playwright mobile/touch gameplay.

A PR is not ready to merge if any gate fails. A successful build alone is not acceptance evidence.

## Visual and interaction acceptance

- Classic 2048 visual language: warm neutral board, clear empty cells, distinct tile values and high contrast.
- Canvas backing resolution is capped at 3× device pixel ratio to avoid blurry rendering without excessive GPU use.
- Board and HUD fit common mobile portrait screens; safe areas and no page scrolling during play are respected.
- Swipes have clear success/merge/no-op feedback; animation respects reduced-motion preferences.
- Verify on real iOS and Android devices before claiming physical-device compatibility. Playwright emulation is not a substitute for that test.

## Release flow

Feature branch → pull request → all quality gates green → merge to main → Pages build and deployment → verify published game URL. Record the PR, merge commit, CI runs and deployment result in WORKLOG.
