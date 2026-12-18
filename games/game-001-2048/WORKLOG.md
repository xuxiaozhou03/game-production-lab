# Game 001 Work Log

## Current change — Classic directional 2048

**Branch:** `feat/game-001-classic-2048-swipe`  
**Base:** main at `7d7c3b4ff39f2eef3e883848f2552219723b71e1`  
**Status:** implementation committed to feature branch; awaiting PR CI evidence.

## Versioned gameplay decision v1.2

The active game is traditional 2048, replacing the previous arbitrary tile drag-and-drop prototype:

- 4×4 board with two initial 2/4 tiles (90% / 10%).
- Swipe up/down/left/right; keyboard arrows are equivalent.
- All tiles compact toward the swipe edge.
- Equal adjacent tiles merge once per swipe; merged results cannot merge again in the same swipe.
- Every successful swipe spawns exactly one tile if space remains.
- No-op swipes do not spawn or score.
- Score gain equals merged result value.
- Win at 2048; game over only when full with no legal adjacent merge.
- Best score persists across restarts.

## Implementation

- Replaced drag/drop reducer with deterministic directional move core.
- Replaced tile dragging UI with board swipe and keyboard directional controls.
- Restored classic 2048 board/tile visual language.
- Phaser canvas resolution now follows devicePixelRatio, capped at 3×; adjusted board sizing for short mobile portrait screens.
- Updated unit tests, pointer-swipe and Pixel 7 touch-emulation E2E tests, acceptance criteria and README.
- Added an aggregate `test:ci` command.
- PR quality workflow checks typecheck, gameplay unit tests, production build, desktop and mobile browser interactions.
- Pages workflow repeats typecheck, unit, build and Playwright acceptance before deployment.

## Release gates

1. Feature branch PR.
2. All PR quality checks green.
3. Review changed gameplay and visual implementation.
4. Merge to main only after gates pass.
5. Main push triggers Pages workflow; deployment repeats gameplay gates.
6. Verify the published URL and record the deployment run.
7. Real iOS/Android device playtest remains separate from Playwright emulation.

## Verification status

No local test result is claimed from the GitHub file-editing session. The authoritative results are the feature-branch GitHub Actions checks linked from the PR. Real-device testing is still pending.
