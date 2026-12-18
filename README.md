# Game Production Lab

A practical lab for designing, building, testing, and shipping complete small games with a low-cost workflow centered on ChatGPT, AI-generated assets, code, GitHub, and GitHub Actions.

**Every game in this project is mobile-first.** Phones are the primary product target; portrait orientation and touch interaction are the defaults unless a game's mechanics justify a documented exception.

The goal is not merely to prove that code can produce a playable demo. The goal is to discover repeatable ways to produce games that people genuinely want to play.

## Core idea

Many small games are systems of rules, state, choices, feedback, and progression. These can be researched and designed with ChatGPT, implemented deterministically in code, and tested repeatedly through automation.

Separate production into three cooperating layers:

1. **Mechanics and rules:** objectives, player actions, state transitions, win/loss conditions, levels, difficulty, scoring, and balancing.
2. **Presentation assets:** backgrounds, characters, icons, sound, effects, and typography. Use AI-generated, procedural, and reusable assets where they meet the quality bar.
3. **Player experience:** mobile-first controls, responsive layout, readability, pacing, onboarding, feedback, accessibility basics, and reward. These are product requirements, not decorative polish.

This separation keeps the core game testable without pretending that visual quality or fun can be solved by code alone.

## Production model

| Part | Responsibility |
| --- | --- |
| ChatGPT | Research audiences and comparable games; develop concepts; design mechanics and levels; plan art direction; write specifications and code; inspect failures; propose iterations. |
| AI image generation | Produce characters, scenes, backgrounds, props, icons, UI, and other game-ready visual assets. |
| Game code and engine | Implement rules, state, rendering, input, animation, levels, scoring, and platform integration. |
| GitHub | Source of truth for code, design documents, assets, levels, decisions, tests, and project status. |
| GitHub Actions | Run tests and simulations; validate assets and rules; build, package, publish, and archive playable versions. |
| Human playtesting | Judge whether the game is understandable, satisfying, memorable, and worth returning to on real devices. |

Third-party services and models are optional specialist capabilities, not the foundation. Prefer free, open-source, and low-cost approaches during experiments.

## Mobile-first product standard

All games are designed for phones first.

- **Portrait-first:** use portrait layout by default. Choose landscape only when the gameplay genuinely benefits from it, and record the reason in the game's design document.
- **Touch-first:** essential gameplay must work naturally with fingers. Do not depend on hover or precision mouse input.
- **Phone-responsive:** adapt to common screen sizes and aspect ratios; keep essential gameplay and controls visible without horizontal scrolling.
- **Safe areas:** account for notches, rounded corners, and full-screen safe-area insets.
- **Thumb-friendly:** make controls readable, reachable, and comfortably tappable.
- **Performance-aware:** test loading, memory, rendering, and responsiveness on representative mid-range and lower-end phones.
- **Mobile acceptance first:** test phone layouts and touch interactions before treating desktop compatibility as complete.
- **Real-device validation:** Playwright mobile emulation supports CI, but does not replace testing on real phones and target mini-game runtimes.

These requirements apply to every game regardless of genre, engine, or release platform. The full mandatory standard is documented in [Mobile-First Production Standard](docs/production-standards/MOBILE_FIRST.md).

## What good output means

A successful deliverable should be:

- **Playable:** a complete experience, not a technical proof of concept.
- **Understandable:** players can learn the goal and controls without unnecessary friction.
- **Engaging:** the core loop creates meaningful choices, curiosity, challenge, or delight.
- **Mobile-ready:** the primary phone experience is comfortable, readable, responsive, and reliable.
- **Verifiable:** important rules and behaviors have repeatable tests.
- **Reproducible:** the repository can rebuild the same release.
- **Editable:** mechanics, levels, and assets can be iterated independently.
- **Worthwhile:** the concept serves a real audience and has a plausible reason to be played or shared.

Automated tests prove specified behavior works. They do not prove a game is fun or commercially viable; those require human feedback and market evidence.

## Production workflow

1. **Discover:** identify a target audience, player need, comparable games, and a plausible reason this game should exist.
2. **Choose:** compare concepts against player value, distinctiveness, scope, feasibility, and testability.
3. **Select platforms and technology:** define phone orientation and distribution targets, then choose the engine based on actual platform support and migration cost.
4. **Specify:** freeze the core loop, rules, touch controls, mobile layout, performance constraints, and acceptance criteria.
5. **Create assets:** generate or produce the visual and audio assets needed for the playable experience.
6. **Prototype and build:** implement the smallest complete playable version, prioritizing the core mobile journey.
7. **Verify:** automate rules, edge cases, regressions, mobile viewport behavior, and touch interactions.
8. **Playtest:** observe real players on real phones; record confusion, engagement, defects, and replay intent.
9. **Adapt and release:** complete the required Web, WeChat, Douyin, or overseas platform work and publish only after target-platform checks.
10. **Iterate:** improve based on player feedback and release evidence.

## Technology selection

Choose tools according to the game and its target platforms; do not force every game into one engine.

| Technology | Typical fit |
| --- | --- |
| Cocos Creator | Strong candidate for WeChat and Douyin mini games; verify current runtime and platform support. |
| Phaser | Mobile Web 2D games and fast browser-playable prototypes. |
| PixiJS | Lightweight 2D rendering and custom game systems. |
| HTML5 / JavaScript | Very small mechanics experiments and simple Web games. |

Evaluate touch and pointer input, mobile rendering performance, asset and package limits, platform APIs, persistence, ads, sharing, login, lifecycle, review requirements, and migration cost before committing to a stack.

Web is a useful validation and distribution target, but it is not a mandatory intermediate step. When a game is clearly intended for a domestic mini-game platform and direct Cocos development is more efficient, it may be built for that platform first.

## Repository map

- `PROJECT.md` — mission, principles, scope, and workflow.
- `docs/production-standards/` — standards that apply across all games.
- `docs/` — research, game design documents, decisions, playtest notes, and quality criteria.
- `games/` — individual game experiments and deliverables.
- `shared/` — validated reusable assets, components, and utilities.
- `templates/` — reusable game project starters.
- `portal/` — unified GitHub Pages game catalogue and publication manifest.
- `.github/workflows/` — automated checks and Pages deployment workflows.
- `WORKLOG.md` — concise task status and milestone records.

The Pages portal lists games whose `status` is `published` in `portal/games.json`. Add future games to the publication manifest only after their mobile acceptance criteria, build output, and release readiness are verified.

Repository files are the source of truth; a separate issue-management system is not required.

## Working principles

1. Start with audience value and player experience, not a technology showcase.
2. **Design every game for mobile first.**
3. Research before committing; distinguish evidence from assumptions.
4. Define the smallest complete experience that can test the central hypothesis.
5. Separate mechanics, assets, and experience so each can be improved deliberately.
6. Automate deterministic checks; use human judgment where quality is subjective.
7. Reuse patterns only after experiments demonstrate their value.
8. Keep scope controlled and record important decisions in repository documents.
9. Treat failed experiments as evidence and change direction when an approach is structurally mismatched.

## Current status

**Stage:** Game 001 is being rebuilt as a Phaser 4.3.0 canvas game on feat/game-001-phaser-drag-merge. The individual-tile drag-and-drop rules remain frozen in docs/GDD_GAME_001_2048.md. PR #3 was closed without merging because its DOM/CSS implementation did not follow the game-first architecture. The replacement implementation is under review in draft PR #5. GitHub Actions passed on commit 7667526, including unit tests, production build, desktop/mobile browser tests and a touch-drag test on Pixel 7 emulation; real-phone playtesting remains pending.

See [PROJECT.md](PROJECT.md) for the working charter, [Mobile-First Production Standard](docs/production-standards/MOBILE_FIRST.md) for mandatory cross-game requirements, [Game 001 design](docs/GDD_GAME_001_2048.md) for the first experiment, and [the portal](portal/) for the site entry point.


## Game-first H5 and cross-platform development

**H5 is a game, not a webpage.** Build a playable game using game-oriented architecture and presentation—scenes, game loop, input, rules, rendering, animation, audio, and feedback. Select a suitable code-first framework such as Phaser or PixiJS when appropriate; do not default to website-style layouts or require a visual editor.

**Reuse the game, adapt the implementation.** Across H5, WeChat Mini Games, Douyin Mini Games, and overseas platforms, reuse game design, rules, level/configuration data, art direction, and assets wherever practical. Implement rendering, input, audio, loading, lifecycle, storage, ads, login, sharing, packaging, and platform services using each target platform's supported APIs and idiomatic approach. Do not assume Phaser browser code runs unchanged in a mini-game runtime.

Keep genuinely platform-independent game logic shared, but do not force runtime-dependent code into one universal implementation. H5 is not a mandatory intermediate step; direct development for the primary mini-game platform is valid when it is more efficient.

See [Game-First and Cross-Platform Development Standard](docs/production-standards/GAME_FIRST_CROSS_PLATFORM.md) for the mandatory detailed policy.
