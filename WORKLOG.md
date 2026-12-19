# Project Work Log

## Current stage

**Stage:** Production workflow v1 is being formalized in branch `docs/game-production-pipeline-v1`. Game 001 (classic directional 2048) is frozen as the initial H5 engineering sample. The workflow upgrade is documentation and reusable process scaffolding; it does not change the 2048 gameplay implementation.

## Current status

| Workstream | Status | Evidence / notes |
| --- | --- | --- |
| Game-first and mobile-first principles | Established | `PROJECT.md`, `docs/production-standards/GAME_FIRST_CROSS_PLATFORM.md`, `MOBILE_FIRST.md` |
| Classic 2048 H5 sample | Frozen | `games/game-001-2048/`; traditional four-direction swipe rules |
| Core rules and browser acceptance | Implemented | Unit tests and Playwright gameplay tests in Game 001 |
| H5 Pages pipeline | Implemented | `.github/workflows/deploy-pages.yml`, `game-001-2048.yml`, `production-experience.yml` |
| Production workflow v1 | In progress | `docs/production-process/PRODUCTION_WORKFLOW.md` |
| Visual art direction standard | Added in this branch | `docs/production-standards/VISUAL_ART_DIRECTION.md` |
| AI asset pipeline standard | Added in this branch | `docs/production-standards/AI_ASSET_PIPELINE.md` |
| Quality gate checklist | Added in this branch | `docs/production-process/QUALITY_GATE_CHECKLIST.md` |
| H5 starter contract | Added in this branch; executable template not yet extracted | `templates/h5-game/README.md` |
| Platform adaptation template | Added in this branch | `templates/platform-adaptation/README.md` |
| Real-device validation | Pending | Playwright mobile emulation is not physical-device certification |
| Game 002 | Not started | Must begin with M0/M1, not implementation |

## Game 001 freeze decision

- Preserve the classic 4×4 directional-slide 2048 rules and current H5 implementation.
- Preserve the current Phaser scene/runtime, touch input, sound controls, haptic attempt and automated tests.
- Do not add features or undertake another visual redesign as part of the process upgrade.
- Fix only correctness, security, build, deployment or release-blocking defects; keep any such fix narrowly scoped and tested.
- Do not describe mocked vibration as physical haptics or scheduled audio as confirmed audible playback.
- Keep the existing Pages URL and portal entry.

Latest recorded main revision: `efc169d9413c0dcfec4ca929c58b7026863418bf`. The merge-triggered Quality Gates and Pages deployment/production smoke were reported successful in workflow run `50417555363` and `50417555349`. Real iOS/Android device validation remains separate.

## Production workflow decision

New games follow M0 Discover → M1 Design/visual approval → M2 playable vertical slice → M3 complete game → M4 automated verification → M5 human playtest → M6 H5 release → M7 platform adaptation/delivery → M8 retrospective.

H5 is the default validation surface when it adds value, not a mandatory intermediate architecture. We reuse rules, data, assets and design; each target platform gets its own supported runtime integration and acceptance.

## Next actions

1. Review and merge the production workflow documentation PR after checking its contents.
2. Use the workflow to create a reusable, executable H5 starter only after extracting proven patterns from Game 001 and validating it.
3. Before Game 002 coding, complete M0 and M1, including approved gameplay key art and asset plan.
4. Add visual screenshot fixtures and reporting to CI incrementally; do not turn subjective art approval into a misleading pass/fail metric.
5. Schedule real-device H5 checks and later official WeChat/Douyin developer-tool checks for actual platform releases.

## Update convention

Keep this file factual. Update milestone states only when evidence exists. Link PRs, commits, Actions runs, captures and playtest records. Record blockers and one concrete next action.
