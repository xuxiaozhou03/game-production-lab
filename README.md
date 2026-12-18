# Game Production Lab

A practical lab for designing, building, testing, and shipping complete small games with a low-cost workflow centered on web ChatGPT, GitHub, and GitHub Actions.

The goal is not merely to prove that code can produce a playable demo. The goal is to discover repeatable ways to produce games that people genuinely want to play.

## Core idea

Many small games are systems of rules, state, choices, feedback, and progression. These can be researched and designed with ChatGPT, implemented deterministically in code, and tested repeatedly through automation.

Separate production into three cooperating layers:

1. **Mechanics and rules:** objectives, player actions, state transitions, win/loss conditions, levels, difficulty, scoring, and balancing.
2. **Presentation assets:** backgrounds, characters, icons, sound, effects, and typography. Prefer procedural graphics and reusable components where sufficient; add external assets only when they materially improve the result.
3. **Player experience:** controls, responsiveness, pacing, onboarding, feedback, and reward. These are product requirements, not decorative polish.

This separation keeps the core game testable without pretending that visual quality or fun can be solved by code alone.

## Production model

| Part | Responsibility |
| --- | --- |
| Web ChatGPT | Research audiences and comparable games; develop concepts; design mechanics and levels; write specifications and code; inspect failures; propose iterations. |
| GitHub | Source of truth for code, design documents, assets, levels, decisions, tests, and project status. |
| GitHub Actions | Run tests and simulations; validate levels and rules; build, package, publish, and archive playable versions. |
| Human playtesting | Judge whether the game is understandable, satisfying, memorable, and worth returning to. |

Third-party services and models are optional specialist capabilities, not the foundation. Prefer free, open-source, and low-cost approaches during experiments.

## What good output means

A successful deliverable should be:

- **Playable:** a complete experience, not a technical proof of concept.
- **Understandable:** players can learn the goal and controls without unnecessary friction.
- **Engaging:** the core loop creates meaningful choices, curiosity, challenge, or delight.
- **Verifiable:** important rules and behaviors have repeatable tests.
- **Reproducible:** the repository can rebuild the same release.
- **Editable:** mechanics, levels, and assets can be iterated independently.
- **Worthwhile:** the concept serves a real audience and has a plausible reason to be played or shared.

Automated tests prove specified behavior works. They do not prove a game is fun or commercially viable; those require human feedback and market evidence.

## Initial scope

Start with one small, complete browser-based 2D game whose value comes primarily from rules and interaction rather than complex character animation or asset-heavy 3D production.

The first experiment should have a defined audience and player promise, one distinctive core mechanic, a short complete gameplay loop, a small set of levels or bounded progression, clear feedback, automated rule tests, a browser-playable build, and documented human playtesting.

Do not build a general-purpose game engine or production platform before a real game validates the workflow.

## Suggested technical direction

Choose tools according to the game. For an initial browser 2D experiment, JavaScript or TypeScript with Phaser, browser-native APIs, Playwright, and GitHub Actions is a reasonable candidate. Keep the project simple until requirements justify more infrastructure.

## Repository map

- `PROJECT.md` — mission, principles, scope, and workflow.
- `docs/` — research, game design documents, decisions, playtest notes, and quality criteria.
- `games/` — individual game experiments and deliverables.
- `portal/` — unified GitHub Pages game catalogue and publication manifest.
- `.github/workflows/` — automated checks and Pages deployment workflows.
- `WORKLOG.md` — concise task status and milestone records.

The Pages portal lists games whose `status` is `published` in `portal/games.json`. The deployment workflow builds Game 001 and assembles the portal plus the game at `/games/2048/`. Add future games to the publication manifest only after their build output and release readiness are verified.

Repository files are the source of truth; a separate issue-management system is not required.

## Working principles

1. Start with audience value and player experience, not a technology showcase.
2. Research before committing; distinguish evidence from assumptions.
3. Define the smallest complete experience that can test the central hypothesis.
4. Separate mechanics, assets, and experience so each can be improved deliberately.
5. Automate deterministic checks; use human judgment where quality is subjective.
6. Keep scope controlled and record important decisions in repository documents.
7. Reuse patterns only after experiments demonstrate their value.
8. Treat failed experiments as evidence and change direction when an approach is structurally mismatched.

## Current status

**Stage:** Game 001 (2048-style number merge) has a playable implementation and passing automated CI. A unified Pages portal and deployment workflow have been added to the open Draft PR; public deployment and human playtesting are still pending.

See [PROJECT.md](PROJECT.md) for the working charter, [Game 001 design](docs/GDD_GAME_001_2048.md) for the first experiment, and [the portal](portal/) for the site entry point.
