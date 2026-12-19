# Project Work Log

## Current stage

**Stage:** Production workflow v1 is merged. The executable H5 starter and its dedicated quality workflow are merged to main; PR checks passed. Post-merge main-branch verification is running. Game 001 (classic directional 2048) remains frozen and was not changed by the starter work.

## Current status

| Workstream | Status | Evidence / notes |
| --- | --- | --- |
| Game-first and mobile-first principles | Established | `PROJECT.md`, production standards |
| Classic 2048 H5 sample | Frozen | `games/game-001-2048/`; traditional four-direction swipe rules |
| Core rules and browser acceptance | Implemented | Unit tests and Playwright gameplay tests in Game 001 |
| H5 Pages pipeline | Implemented | `.github/workflows/deploy-pages.yml` |
| Production workflow v1 | Merged | `docs/production-process/PRODUCTION_WORKFLOW.md` |
| Visual art direction and AI asset standards | Merged | `docs/production-standards/` |
| Runnable Phaser H5 starter | Merged | `templates/h5-game/`; Phaser 4 + TypeScript + Vite |
| Starter unit tests and gameplay E2E | PR checks passed | Vitest rules tests; Playwright desktop and Pixel 7 touch-emulation |
| Visual evidence capture | Implemented | Title, gameplay and result screenshots uploaded as Actions artifact |
| Starter quality workflow | Merged; main-branch run in progress at update time | `.github/workflows/h5-starter.yml` |
| Pixel-baseline visual comparison | Not implemented | Current stage captures and retains screenshots; human review still required |
| Platform adaptation template | Merged | `templates/platform-adaptation/README.md` |
| Real-device validation | Pending | Playwright device emulation is not physical-device certification |
| Game 002 | Not started | Must complete M0/M1 before implementation |

## H5 starter delivery

- PR #18 merged as `61fbc74dd081efbe5ec5066ef9e35338a533a355`.
- PR quality run `50421777373` passed typecheck, Vitest, production build, Playwright desktop/mobile-emulation tests and artifact upload.
- Playwright artifact includes screenshots/reports/traces: [run 50421777373](https://github.com/xuxiaozhou03/game-production-lab/actions/runs/50421777373).
- Main push verification: [run 50421946486](https://github.com/xuxiaozhou03/game-production-lab/actions/runs/50421946486) (check current status before treating main validation as complete).
- The example game is intentionally disposable and is not a prescribed art direction.
- Screenshot capture is not yet pixel-baseline comparison. Human visual review remains mandatory.

## Game 001 freeze decision

- Preserve the classic 4×4 directional-slide 2048 rules and current H5 implementation.
- Preserve the current Phaser scene/runtime, touch input, sound controls, haptic attempt and automated tests.
- Do not add features or undertake another visual redesign as part of the process upgrade.
- Fix only correctness, security, build, deployment or release-blocking defects; keep any such fix narrowly scoped and tested.
- Do not describe mocked vibration as physical haptics or scheduled audio as confirmed audible playback.
- Keep the existing Pages URL and portal entry.

Latest recorded Game 001 main revision: `efc169d9413c0dcfec4ca929c58b7026863418bf`. Real iOS/Android device validation remains separate.

## Production workflow decision

New games follow M0 Discover → M1 Design/visual approval → M2 playable vertical slice → M3 complete game → M4 automated verification → M5 human playtest → M6 H5 release → M7 platform adaptation/delivery → M8 retrospective.

H5 is the default validation surface when it adds value, not a mandatory intermediate architecture. We reuse rules, data, assets and design; each target platform gets its own supported runtime integration and acceptance.

## Next actions

1. Complete a physical-phone smoke test of the starter; browser emulation alone is insufficient.
2. Add pixel-baseline visual comparison only after stable screenshot fixtures and review ownership are agreed.
3. Extract further reusable services only after the starter is used by another game.
4. Before Game 002 coding, complete M0 and M1, including approved gameplay key art and asset plan.

## Update convention

Keep this file factual. Update milestone states only when evidence exists. Link PRs, commits, Actions runs, captures and playtest records. Record blockers and one concrete next action.
