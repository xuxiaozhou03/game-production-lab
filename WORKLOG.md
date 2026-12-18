# Work Log

## Current stage

**Stage:** Game 001 drag-and-drop MVP is implemented on `feat/game-001-drag-merge`. The pure TypeScript drag/merge core, mobile-first DOM grid, unit tests, desktop/mobile Playwright interactions and production build have passed GitHub Actions on commit `97d9e2c`. Real-phone human playtesting and final design review remain pending.

## Milestones

| Milestone | Status | Acceptance evidence |
| --- | --- | --- |
| Establish lab mission and principles | Complete | README and PROJECT charter |
| Define reusable game design template | Complete | docs/GAME_DESIGN_TEMPLATE.md |
| Research candidate audiences and game opportunities | Complete (initial desk research) | docs/RESEARCH_GAME_001.md |
| Original directional-slide prototype | Superseded / incorrect mechanic | Existing code and PR #1; not acceptance evidence for the intended game |
| Freeze drag-and-drop Number Merge rules | Updated | docs/GDD_GAME_001_2048.md v1.1 |
| Define observable acceptance criteria and Playwright scenarios | Complete | docs/ACCEPTANCE_CRITERIA_GAME_001.md and implemented Vitest/Playwright suites |
| Implement new game logic and UI | Complete (MVP) | Feature branch `feat/game-001-drag-merge`; PR #3 |
| Run unit tests and real-interaction Playwright tests | Complete | CI run [50295433138](https://github.com/xuxiaozhou03/game-production-lab/actions/runs/50295433138): typecheck, 17 Vitest tests, build and 16 Playwright desktop/mobile tests passed |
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
- Implementation uses TypeScript + Vite with native DOM/CSS grid cells instead of Phaser Canvas. This is a deliberate fit decision for accessible, testable 4×4 drag interactions; the unused Phaser dependency was removed.
- Playwright must exercise real rendered UI interactions and assert visible outcomes. A page-load smoke test is insufficient.
- Keep one GitHub Monorepo and one GitHub Pages portal. Do not create a separate repository for this game.

## Visual feedback iteration — 2026-12-18

Following the first playable MVP review, the UI was upgraded from minimal tile-pop feedback to a more expressive arcade presentation:

- Added FLIP-style tile travel using the Web Animations API after a successful drop.
- Added a springy merge scale/glow burst and optional short haptic feedback where supported.
- Added a distinct pop-in for newly spawned tiles.
- Added score-card pulse and floating +value reward at the merge destination.
- Added a dedicated victory-card entrance animation.
- Reworked the visual theme to a higher-contrast dark arcade palette with value-specific tile gradients.
- Preserved `prefers-reduced-motion` support.
- Added Playwright assertions for merge, spawn, score and victory feedback classes.

The visual iteration is committed on the feature branch. CI is running for the latest commits; these new checks are not yet reported as passed.

## Current implementation notes

- The browser UI supports individual tile drag-and-drop, tap/click selection followed by destination selection, and keyboard focus/select/navigate/confirm.
- Successful moves and merges spawn one tile when a free cell exists; invalid actions do not spawn.
- Victory is terminal with final score and a New Game action; no Continue control exists.
- Best score is stored locally; current-run persistence is intentionally omitted.
- Playwright has desktop Chromium and Pixel 7 mobile-emulation projects, with deterministic development-only fixtures and real UI pointer/keyboard gestures.
- Known rules reachability issue: with 2/4-only spawning and stop-at-2048, a full board of 16 distinct tiles cannot occur in a valid run. The generic game-over predicate is implemented and tested on a synthetic board; changing this rule would require a separate design decision.

## Next action

Conduct real-phone touch playtesting (including small-screen and safe-area checks), review the known game-over reachability issue, and decide whether the frozen rules should remain unchanged. Keep PR #3 as draft until those product checks are reviewed; do not merge without user approval.

## Update convention

When a milestone changes, update its status and link the relevant evidence. Record blockers and the next concrete action. Keep entries factual and concise.
