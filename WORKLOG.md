# Work Log

## Current stage

**Stage:** Game 001 has been re-scoped after identifying that the merged first implementation used the wrong mechanic. The original directional-slide 2048 implementation is superseded. The drag-and-drop Number Merge gameplay specification is frozen at v1.1; acceptance-test planning is the next gate. No replacement gameplay code has been implemented or verified yet.

## Milestones

| Milestone | Status | Acceptance evidence |
| --- | --- | --- |
| Establish lab mission and principles | Complete | README and PROJECT charter |
| Define reusable game design template | Complete | docs/GAME_DESIGN_TEMPLATE.md |
| Research candidate audiences and game opportunities | Complete (initial desk research) | docs/RESEARCH_GAME_001.md |
| Original directional-slide prototype | Superseded / incorrect mechanic | Existing code and PR #1; not acceptance evidence for the intended game |
| Freeze drag-and-drop Number Merge rules | Updated | docs/GDD_GAME_001_2048.md v1.1 |
| Define observable acceptance criteria and Playwright scenarios | Updated | docs/ACCEPTANCE_CRITERIA_GAME_001.md; tests not implemented yet |
| Implement new game logic and UI | Not started | Must follow frozen specification and acceptance plan |
| Run unit tests and real-interaction Playwright tests | Not started | CI evidence required |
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
- Existing Phaser 4.3.0 + TypeScript + Vite stack is retained provisionally; confirm implementation fit before coding.
- Playwright must exercise real rendered UI interactions and assert visible outcomes. A page-load smoke test is insufficient.
- Keep one GitHub Monorepo and one GitHub Pages portal. Do not create a separate repository for this game.

## Next action

Review/refine the acceptance scenarios against the frozen GDD, then implement the new mechanics and Playwright tests on the dedicated fix branch. Do not merge or publish the old directional-slide implementation as the intended Game 001 experience.

## Update convention

When a milestone changes, update its status and link the relevant evidence. Record blockers and the next concrete action. Keep entries factual and concise.
