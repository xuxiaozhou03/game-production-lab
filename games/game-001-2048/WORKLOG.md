# Game 001 Work Log

## Current stage

**Stage:** Arcade presentation pass in progress on `feat/game-001-phaser-drag-merge`. PR #5 remains Draft and unmerged. Frozen drag-and-drop rules are unchanged.

## Milestones

| Milestone | Status | Evidence |
| --- | --- | --- |
| Freeze gameplay rules | Complete | `docs/GDD_GAME_001_2048.md` v1.1 |
| Implement Phaser touch-first game core and canvas play | Complete for current MVP | `src/game/logic.ts`, `src/main.ts` |
| Add arcade boot, real local-resource preload, title menu and gameplay scene flow | Implemented; CI verification pending | `src/main.ts` Boot / Preload / Menu / Gameplay scenes |
| Add merge, spawn, invalid-drop, drag-target and audio feedback | Implemented; CI verification pending | Phaser tweens, graphics effects and Web Audio tones in `src/main.ts` |
| Add scene-flow browser acceptance test | Implemented; CI verification pending | `tests/e2e/game.spec.ts` |
| Unit, browser and mobile-emulation verification | Previous code version passed | GitHub Actions run 50318165523 passed before the arcade presentation changes |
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

## Arcade presentation pass

- Boot → Preload → Menu → Gameplay scene flow.
- Preload progress is driven by actual Phaser loader progress for locally embedded SVG game visuals; development test fixtures intentionally bypass the title menu.
- Title scene has animated number tiles, a clear start action and best-score display.
- Drag pickup and target highlighting distinguish valid and invalid destinations.
- Successful merge adds a ring/particle burst and floating callout; new tiles pop in; invalid drops pulse and return.
- Procedural Web Audio tones provide pickup, move, merge and invalid-action feedback when audio is available.
- Decorative and merge effects respect reduced-motion preference.

## Architecture

- Shared core is plain TypeScript and has no Phaser/browser dependencies.
- H5 presentation/input use Phaser 4.3.0 and the browser canvas runtime.
- Best score persistence is isolated from game rules.
- WeChat/Douyin runtime adapters are intentionally not implemented by copying the Phaser browser bundle.

## Next gate

Wait for GitHub Actions to validate the presentation pass, then inspect browser/mobile-emulation evidence. Run the game on at least one real iOS or Android phone and verify touch pickup, drag tracking, release target, invalid-drop return, merge feedback, safe areas and narrow-screen layout. Do not promote the PR from Draft or merge without explicit review and approval.
