# Work Log

## Current stage

**Stage:** Game 001 is being rebuilt as a Phaser 4.3.0 canvas game on feat/game-001-phaser-drag-merge. PR #3 was closed without merging. The frozen drag-and-drop Number Merge specification remains authoritative. Draft PR #5 contains the new implementation. GitHub Actions passed on commit 7667526; real-phone playtesting remains pending.

## Milestones

| Milestone | Status | Acceptance evidence |
| --- | --- | --- |
| Establish lab mission and principles | Complete | README and PROJECT charter |
| Define reusable game design template | Complete | docs/GAME_DESIGN_TEMPLATE.md |
| Research candidate audiences and game opportunities | Complete (initial desk research) | docs/RESEARCH_GAME_001.md |
| Original directional-slide prototype | Superseded / incorrect mechanic | Existing code and PR #1; not acceptance evidence for the intended game |
| Freeze drag-and-drop Number Merge rules | Updated | docs/GDD_GAME_001_2048.md v1.1 |
| Define observable acceptance criteria and Playwright scenarios | Updated | docs/ACCEPTANCE_CRITERIA_GAME_001.md; tests not implemented yet |
| Implement new game logic and UI | In progress | Draft PR #5; Phaser canvas implementation on feat/game-001-phaser-drag-merge |
| Run unit tests and real-interaction Playwright tests | Complete | GitHub Actions run 50317848685 passed on commit 7667526; desktop, mobile emulation and touch drag verified |
| Human playtest and release | Not started | Human observations, verified build and deployment required |
| Review and generalize production workflow | Not started | Evidence-backed retrospective |

## Current decisions

- Game 001 is an individual-tile drag-and-drop merge puzzle, not classic directional-slide 2048.
- Any tile can be dragged to any empty cell or any equal-valued tile anywhere on the board; adjacency is not required.
- Different-valued occupied destinations, dropping outside the board, and dropping on the source are invalid/no-op.
- Every successful move or merge spawns one new tile if an empty cell exists; distribution is 90% 2 and 10% 4.
- A merge doubles the value at the destination, clears the source, and adds the resulting value to score.
- No chain merge occurs.
- Reaching 2048 ends the current run and prompts a new game; no continue option.
- Game over requires a full board with no equal-valued pair anywhere.
- Restart resets the run and preserves best score.
- Mobile portrait and touch-first interaction are primary requirements; mouse and accessible keyboard support are secondary compatibility/accessibility requirements.
- H5 uses Phaser 4.3.0 + TypeScript + Vite; game rules remain in plain TypeScript independent from Phaser and browser APIs.
- Playwright must exercise real rendered UI interactions and assert visible outcomes. A page-load smoke test is insufficient.
- Keep one GitHub Monorepo and one GitHub Pages portal. Do not create a separate repository for this game.

## Next action

Run real-phone touch playtests, review the draft PR and record device evidence. Do not merge or publish until the new implementation is reviewed and accepted.

## Update convention

When a milestone changes, update its status and link the relevant evidence. Record blockers and the next concrete action. Keep entries factual and concise.
