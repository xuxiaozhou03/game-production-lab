# Game 001 — Acceptance Criteria and Playwright Plan

> Status: Acceptance scenarios implemented; CI verification passed on 2026-12-18
> Date: 2026-12-18
> Source of truth: docs/GDD_GAME_001_2048.md
> These are planned acceptance tests, not evidence that tests have already been implemented or passed.

## 1. Test principles

- Test from the player's perspective through the rendered UI.
- Use real Playwright pointer input for drag-and-drop; do not call internal game logic to simulate a player's action.
- Assert visible board values, positions, score, status messages, and restart behavior.
- Use stable selectors and accessible roles, not brittle CSS or Phaser internals.
- Control randomness in E2E runs through a test-only deterministic seed/fixture. Disable the fixture in production.
- Keep pure rule tests in Vitest; use Playwright for browser interaction and end-to-end transitions.
- Establish a known board with a test fixture, then perform the actual player gesture in the browser.

## 2. Testability contract

The implementation must expose stable UI semantics:

- Board: data-testid="game-board".
- Cell: data-testid="cell-r-c", with zero-based row/column and data-row/data-col attributes.
- Tile: data-testid="tile-{tileId}", with data-value and accessible name such as “Tile 2”.
- Score: data-testid="score".
- Best score: data-testid="best-score".
- Game status: data-testid="game-status".
- Restart control: accessible name “New Game” (Chinese UI may use “重新开始”).
- Victory notification: accessible dialog/status showing final score and a New Game button.
- Game-over notification: accessible dialog/status with a New Game button.

A tile must be discoverable by stable identity and current value. A cell must expose its occupant or be queryable as empty. If Phaser renders in canvas, provide a synchronized accessible DOM interaction/semantic layer for cells and tiles. It must represent the same authoritative game state, not a separate mock.

### Deterministic E2E fixture

Provide a test-only way to load a known board and deterministic spawn sequence in CI. The fixture must be disabled in production builds and must not change normal player controls. Playwright still performs actual pointer/keyboard gestures after fixture setup.

Suggested fixture cases:
- move-to-empty: source tile, empty destination, known next spawn cell/value.
- merge-equal: equal tiles in non-adjacent cells, known spawn cell/value.
- reject-different: source and destination have different values.
- reject-outside: source tile near a board edge.
- win-2048: separate 1024 source and 1024 target.
- game-over: full board with all values distinct.
- full-board-merge-available: full board with an equal pair at non-adjacent cells.

The fixture may be a test-only initialization hook or seeded test URL/configuration, but must be inaccessible in production. Never let a test directly invoke the merge/move reducer as its interaction step.

## 3. Playwright scenarios

### P01 — Initial game
**Given** a fresh game session  
**When** the player opens the game  
**Then** the 4×4 board has 16 cells, exactly two occupied cells, values 2 or 4, score 0, and a visible New Game control.

### P02 — Drag a tile to an empty cell
**Given** a deterministic board with a tile at source and an empty destination  
**When** the player drags the tile onto the empty destination  
**Then** source becomes empty, destination contains the same value, unrelated tiles remain unchanged, score is unchanged, and exactly one new tile appears in a previously empty cell.

### P03 — Successful move spawns exactly once
**Given** at least two empty cells and a controlled spawn sequence  
**When** the player makes one valid move  
**Then** exactly one new tile appears after the move and no additional tile appears after animations settle.

### P04 — Merge equal tiles at non-adjacent positions
**Given** two equal tiles in non-adjacent cells  
**When** the player drags one onto the other  
**Then** destination contains one doubled-value tile, source becomes empty, the original pair no longer exists separately, unrelated tiles remain unchanged, score increases by the resulting value, and exactly one tile spawns if a free cell exists.

### P05 — Merge is not restricted to adjacent cells
**Given** equal tiles separated by at least one row or column  
**When** the player drags one onto the other  
**Then** the merge succeeds as in P04.

### P06 — Reject different-valued destination
**Given** source and destination tiles with different values  
**When** the player drags source onto destination  
**Then** source returns to its original cell, both tiles remain unchanged, score is unchanged, and no tile spawns.

### P07 — Drop outside the board
**Given** a tile on the board  
**When** the player drags it outside the board and releases  
**Then** it returns to source, board and score remain unchanged, and no tile spawns.

### P08 — Drop on source cell
**Given** a tile on the board  
**When** the player starts and ends the drag on the same cell  
**Then** no state changes and no tile spawns.

### P09 — Cancelled pointer gesture
**Given** a tile being dragged  
**When** the pointer/touch gesture is cancelled  
**Then** tile returns to source and no game state changes.

### P10 — No chain merge
**Given** equal source/target tiles and another tile equal to their doubled result elsewhere  
**When** the player merges the first pair  
**Then** only one merge occurs; the new tile does not automatically merge with the third tile.

### P11 — Score rules
**Given** a known board and score  
**When** the player moves to an empty cell  
**Then** score does not change.  
**When** the player merges equal tiles  
**Then** score increases by exactly the resulting doubled value.

### P12 — Reaching 2048 ends the run
**Given** a board with a 1024 source and separate 1024 target  
**When** the player merges them  
**Then** a 2048 tile appears at destination, score increases by 2048, a victory notification appears, the final score is shown, and a New Game action is offered.

### P13 — Victory requires a new game
**Given** the victory notification after reaching 2048  
**When** the player attempts another tile drag  
**Then** the completed board does not change and no further tile action is accepted.

### P14 — Start a new game after victory
**Given** the victory notification  
**When** the player chooses New Game  
**Then** a fresh board with exactly two tiles appears, score resets to 0, the victory state clears, and best score is preserved.

### P15 — Full board with equal pair remains playable
**Given** all 16 cells are occupied and at least two tiles share a value, even when non-adjacent  
**When** the board is displayed  
**Then** Game Over is not shown; the player can merge that pair.

### P16 — Game over only when full and no equal pair exists
**Given** all cells are occupied and every tile value is unique  
**When** the game evaluates the board after a successful action  
**Then** Game Over appears and further tile actions are blocked until New Game.

### P17 — Restart
**Given** a run with non-zero score or win/game-over state  
**When** the player chooses New Game  
**Then** a fresh board with exactly two tiles appears, score resets to 0, win/game-over states clear, and best score is preserved.

### P18 — Keyboard-accessible alternative
**Given** a keyboard user  
**When** they select a source tile, navigate to a destination, and confirm  
**Then** the same movement, merge, and rejection rules apply and visible state matches pointer interaction.

### P19 — Mobile portrait viewport and touch-first play
**Given** common mobile portrait viewports, including a notched phone safe area  
**When** the player performs touch drags to empty and equal-valued cells  
**Then** actions resolve correctly, the full board and essential controls remain visible and usable, there is no horizontal overflow, and page scrolling/pull-to-refresh does not interrupt a board drag.

### P20 — Rapid repeated touch input
**Given** a move/merge animation is resolving  
**When** the player attempts additional rapid drags  
**Then** input is serialized or safely ignored; no tile is duplicated, lost, merged twice, or spawned twice.

### P21 — Best score persistence
**Given** a run has established a best score  
**When** the player reloads or starts a new run  
**Then** best score remains available; malformed stored data does not crash the game.

## 4. Unit-test coverage (Vitest)

Cover pure rules/state transitions independently of rendering:

- Create valid empty 4×4 and initial two-tile boards.
- Move a tile to an empty cell at any distance.
- Merge equal tiles at any distance.
- Reject different-valued occupied destinations.
- Reject out-of-bounds destinations and same-cell no-ops.
- Ensure only source/destination occupancy changes.
- Ensure merge doubles exactly once and clears source.
- Ensure no chain merge.
- Spawn exactly one tile after successful action when an empty cell exists.
- Spawn nothing after invalid/no-op actions or when no empty cell exists.
- Verify 90/10 spawn probability with deterministic RNG boundary values, not statistical flakiness.
- Verify move score is 0 and merge score equals resulting value.
- Detect the 2048 victory threshold, end the run, reject further tile actions, and require a new game.
- Detect victory at 2048 and game over only when the board is full with no equal-valued pair anywhere; victory takes precedence if both conditions arise in one transition.
- Keep a full board playable when any equal pair exists, including non-adjacent pairs.
- Reset run while preserving best score.
- Validate persistence and safely handle malformed values.

## 5. CI acceptance gate

A pull request is eligible for implementation acceptance only when all pass:
1. TypeScript typecheck.
2. Vitest unit tests.
3. Production build.
4. Playwright desktop interaction suite.
5. Playwright mobile viewport/touch suite.
6. No test calls private reducers as a substitute for UI interaction.

A page-load smoke test alone is insufficient.

## 6. Human playtest gate

Automation cannot establish fun or intuitiveness. Before public release, observe first-time players and record:
- Can they discover that each tile moves independently?
- Do they understand empty-cell moves and equal-tile merges without coaching?
- Do they understand why different-valued drops are rejected?
- Is the 2048 victory and new-game prompt clear?
- Is touch dragging accurate and satisfying on real phones, including different screen sizes and safe areas?
- Do they want to play another round?

Record observations and resulting changes in the Game 001 playtest log.


## 7. Implementation notes and known reachability constraint

- The browser implementation uses native DOM grid cells with pointer, click/tap and keyboard interaction. Playwright drives the rendered UI; it does not call the reducer for player actions.
- Development fixtures are enabled only when Vite reports `import.meta.env.DEV`. Production builds do not expose fixture query parameters as a state injection mechanism.
- The full-board/no-equal-pair predicate is unit-tested using a synthetic board. Under the frozen 2/4 spawn, doubling-only merge, and stop-at-2048 rules, that state is mathematically unreachable in normal play (only ten distinct powers of two can occur before the win threshold, versus sixteen cells). This is a design reachability limitation, not a failing implementation test.
- CI evidence: GitHub Actions run [50295433138](https://github.com/xuxiaozhou03/game-production-lab/actions/runs/50295433138) passed typecheck, 17 Vitest tests, production build and all 16 Playwright tests across desktop Chromium and Pixel 7 mobile emulation.
