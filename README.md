# Game Production Lab

A mobile-first small-game production lab using the web ChatGPT experience as the design and engineering workspace, AI-assisted art/audio production, one GitHub monorepo as the source of truth, and GitHub Actions + GitHub Pages for repeatable H5 builds and playtesting.

**The product is a game, not a website.** H5 is our practical first validation and distribution runtime when useful. The long-term deliverable is a platform-appropriate game for H5, WeChat Mini Games, Douyin Mini Games and other selected ecosystems.

## Production model

| Part | Responsibility |
| --- | --- |
| Web ChatGPT | Research, concept selection, GDD, art direction, asset briefs, code, debugging, test analysis and release documentation |
| AI asset production | Coherent game-ready art, effects and audio following the approved art direction |
| Game runtime/code | Rules, state, scenes, rendering, input, animation, audio, progression and platform integration |
| GitHub monorepo | Canonical source for code, GDDs, decisions, assets, tests, platform adaptations and release evidence |
| GitHub Actions | Typecheck, rules tests, simulations, Playwright, visual checks, builds, packaging and deployment |
| GitHub Pages | H5 playable builds and a shared game catalogue |
| Human playtesting | Approve visual direction; judge fun, clarity, pacing, feel and real-device behavior |

## Mandatory production sequence

1. **M0 Discover:** audience, player need, reference games, concept choice, scope and target platforms.
2. **M1 Design:** GDD, core loop, controls, progression, approved art direction, gameplay key screen, asset inventory and audio/motion direction.
3. **M2 Vertical slice:** smallest playable end-to-end experience proving the riskiest mechanic, including representative visuals and feedback.
4. **M3 Complete game:** full agreed start-to-finish experience, content, onboarding, progression, pause/retry and persistence as required.
5. **M4 Automated verification:** deterministic rules tests, simulations, Playwright real interactions, mobile checks, visual fixtures, performance and build.
6. **M5 Human playtest:** real phones, observation records, iteration and explicit experience approval.
7. **M6 H5 release:** PR gates, merge, Pages deployment, live production tests and source-revision traceability.
8. **M7 Platform delivery:** platform-native implementation and official-tool/real-device acceptance for each target.
9. **M8 Retrospective:** evidence-based lessons and promotion of proven reusable patterns.

**M1 visual approval is required before broad gameplay implementation.** A green build or passing unit tests does not prove that a game is polished, fun or ready to ship.

The full gate definitions and evidence requirements are in [Production Workflow](docs/production-process/PRODUCTION_WORKFLOW.md) and [Quality Gate Checklist](docs/production-process/QUALITY_GATE_CHECKLIST.md).

## Mobile-first and game-first

- Phone portrait and touch are defaults unless the game design justifies another orientation.
- Design for safe areas, different aspect ratios, thumb reach, readable UI and representative mid/low-end devices.
- Use game-oriented scenes/state, input, rendering, animation, audio and feedback. Do not build a marketing page/dashboard around the playfield.
- Select Phaser, PixiJS, Cocos or another runtime based on actual game and platform requirements.
- Prefer code-first development where appropriate; a visual editor is optional, not mandatory.

See [Mobile-First Standard](docs/production-standards/MOBILE_FIRST.md) and [Game-First and Cross-Platform Standard](docs/production-standards/GAME_FIRST_CROSS_PLATFORM.md).

## Cross-platform principle

**Reuse the game; adapt the implementation.** Reuse game rules, state models, levels/configuration, art direction, source assets and genuinely portable algorithms. Implement rendering, input, audio, loading, lifecycle, storage, ads, login, sharing, packaging and compliance with each target platform's supported APIs and idioms. Never assume a Phaser browser bundle runs unchanged in WeChat or Douyin runtimes.

H5 is a validation target in this workflow, not a mandatory technical intermediate. A game whose primary target is a mini-game platform may be developed platform-first.

Use [Platform Adaptation Template](templates/platform-adaptation/README.md) for each target and record official developer-tool and real-device evidence.

## Repository map

- `PROJECT.md` — project charter and principles.
- `docs/production-process/` — milestones, gates and evidence requirements.
- `docs/production-standards/` — mobile, visual, asset and platform standards.
- `docs/` — research, GDDs, decisions, playtests and acceptance criteria.
- `games/` — individual game projects.
- `templates/h5-game/` — runnable Phaser 4 + TypeScript + Vite starter with sample gameplay and Playwright tests.
- `templates/platform-adaptation/` — per-platform implementation and acceptance plan.
- `shared/` — only proven reusable code/assets.
- `portal/` — Pages game catalogue.
- `.github/workflows/` — CI, deployment and production experience checks.
- `WORKLOG.md` — current project status and next actions.

## Current project status

**Game 001 — Classic directional 2048 is frozen as the first engineering workflow sample.** Its current code, traditional four-direction swipe rules, Phaser H5 runtime, Playwright tests and Pages deployment path are retained. No new feature or visual redesign is planned under this process upgrade; only narrowly scoped correctness or release-blocking fixes should be considered.

The latest recorded main commit for the audio-unlock and haptics changes is `efc169d9413c0dcfec4ca929c58b7026863418bf`. The merge-triggered Pages workflow and production smoke were reported successful. Playwright haptics use a mock and do not certify physical vibration; browser audio scheduling does not certify audible output on every device. Real-device testing remains a separate requirement.

- [2048 on GitHub Pages](https://xuxiaozhou03.github.io/game-production-lab/games/2048/)
- [GitHub repository](https://github.com/xuxiaozhou03/game-production-lab)
- [2048 release workflow](https://github.com/xuxiaozhou03/game-production-lab/actions/runs/50417555349)

The Pages portal only lists games marked `published` after their release gate is accepted.
