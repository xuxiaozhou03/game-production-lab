# Game 001 Work Log

## Current stage

**Stage:** Rebuilding the playable H5 MVP on branch feat/game-001-phaser-drag-merge using Phaser 4.3.0. PR #3 was closed without merging. The frozen drag-and-drop rules remain the source of truth.

## Milestones

| Milestone | Status | Evidence |
| --- | --- | --- |
| Freeze gameplay rules | Complete | docs/GDD_GAME_001_2048.md v1.1 |
| Define player-facing acceptance scenarios | Complete | docs/ACCEPTANCE_CRITERIA_GAME_001.md |
| Inspect main-branch runtime and dependencies | Complete | Phaser 4.3.0 dependency and existing Canvas scene confirmed |
| Rebuild game core for individual tile drag/drop | In progress | src/game/logic.ts on feature branch |
| Implement Phaser touch-first scene | In progress | src/main.ts on feature branch |
| Unit, browser and mobile-emulation verification | Complete | GitHub Actions run 50317848685 passed: typecheck, Vitest, build, desktop/mobile Playwright and Pixel 7 touch drag |
| Real-phone playtest | Pending | Human test required |
| WeChat/Douyin platform implementation | Not started | Separate platform runtime and official developer-tool validation |

## Frozen gameplay decisions

- 4×4 board; two initial tiles; spawn values 2 (90%) and 4 (10%).
- Drag one tile to any empty cell, or to any equal-valued tile regardless of adjacency.
- Empty-cell move preserves value; merge doubles at the destination and clears the source.
- Different values, same-cell drops, empty sources, and outside-board drops are rejected without spawning.
- Every successful action spawns one tile when an empty cell remains.
- No chain merge. Merge score equals the resulting value.
- Reaching 2048 is terminal and offers a new game; no Continue.
- Game over is a full board with no equal-valued pair anywhere.
- New Game resets current score and preserves best score.
- Mobile portrait and touch are primary; keyboard is a secondary accessible alternative.

## Architecture

- Shared core is plain TypeScript and has no Phaser/browser dependencies.
- H5 presentation/input use Phaser 4.3.0 and the browser canvas runtime.
- Best score persistence is isolated from game rules.
- WeChat/Douyin runtime adapters are intentionally not implemented by copying the Phaser browser bundle.

## Next gate

Run the game on at least one real iOS or Android phone and verify touch pickup, drag tracking, release target, invalid-drop return, merge feedback, safe areas and narrow-screen layout. Record device/browser evidence before promoting the PR from draft. Do not merge without explicit approval.
