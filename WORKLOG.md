# Project Work Log

## Current stage

**Stage:** Runnable H5 starter and visual-evidence CI are under implementation in branch `feat/h5-starter-visual-gates`. Game 001 (classic directional 2048) remains frozen as the initial H5 engineering sample. This work extracts a separate starter and does not modify Game 001.

## Current status

| Workstream | Status | Evidence / notes |
| --- | --- | --- |
| Game-first and mobile-first principles | Established | `PROJECT.md`, production standards |
| Classic 2048 H5 sample | Frozen | `games/game-001-2048/`; traditional four-direction swipe rules |
| Core rules and browser acceptance | Implemented | Unit tests and Playwright gameplay tests in Game 001 |
| H5 Pages pipeline | Implemented | `.github/workflows/deploy-pages.yml` |
| Production workflow v1 | Merged | `docs/production-process/PRODUCTION_WORKFLOW.md` |
| Visual art direction and AI asset standards | Merged | `docs/production-standards/` |
| Runnable Phaser H5 starter | Implemented in branch; CI pending | `templates/h5-game/` |
| Starter gameplay E2E and screenshots | Implemented in branch; CI pending | `templates/h5-game/tests/e2e/` |
| Starter quality workflow | Implemented in branch; CI pending | `.github/workflows/h5-starter.yml` |
| Platform adaptation template | Merged | `templates/platform-adaptation/README.md` |
| Real-device validation | Pending | Playwright device emulation is not physical-device certification |
| Game 002 | Not started | Must complete M0/M1 before implementation |

## Game 001 freeze decision

- Preserve the classic 4×4 directional-slide 2048 rules and current H5 implementation.
- Preserve the current Phaser scene/runtime, touch input, sound controls, haptic attempt and automated tests.
- Do not add features or undertake another visual redesign as part of the process upgrade.
- Fix only correctness, security, build, deployment or release-blocking defects; keep any such fix narrowly scoped and tested.
- Do not describe mocked vibration as physical haptics or scheduled audio as confirmed audible playback.
- Keep the existing Pages URL and portal entry.

Latest recorded main revision: `efc169d9413c0dcfec4ca929c58b7026863418bf`. Real iOS/Android device validation remains separate.

## Production workflow decision

New games follow M0 Discover → M1 Design/visual approval → M2 playable vertical slice → M3 complete game → M4 automated verification → M5 human playtest → M6 H5 release → M7 platform adaptation/delivery → M8 retrospective.

H5 is the default validation surface when it adds value, not a mandatory intermediate architecture. We reuse rules, data, assets and design; each target platform gets its own supported runtime integration and acceptance.

## Next actions

1. Review and merge the runnable starter + visual-evidence CI PR after GitHub Actions passes.
2. Validate the starter on a physical phone; browser emulation alone is insufficient.
3. Extract further reusable services only after the starter is used by another game.
4. Before Game 002 coding, complete M0 and M1, including approved gameplay key art and asset plan.
5. Add automated visual baseline comparison incrementally; screenshot capture/reporting is the first step, not proof of subjective art quality.

## Update convention

Keep this file factual. Update milestone states only when evidence exists. Link PRs, commits, Actions runs, captures and playtest records. Record blockers and one concrete next action.
