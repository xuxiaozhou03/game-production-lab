# Game Production Lab

A mobile-first small-game production lab. The repository is the source of truth for game design, code, assets, tests and release evidence.

## Current status

Game 001 is being rebuilt as a Phaser 4.3.0 canvas game on branch feat/game-001-phaser-drag-merge. The individual-tile drag-and-drop rules are frozen in docs/GDD_GAME_001_2048.md. PR #3 was closed without merging because its DOM/CSS implementation did not follow the game-first architecture. The new implementation is in progress; automated CI and real-phone playtesting are not yet verified.

See PROJECT.md, docs/production-standards/MOBILE_FIRST.md, docs/production-standards/GAME_FIRST_CROSS_PLATFORM.md and docs/GDD_GAME_001_2048.md for project principles and Game 001 specifications.

## Core production principles

- Build games, not webpages. H5 uses a game-oriented runtime and game presentation.
- Choose technology by game type and target platform. Prefer code-first engines such as Phaser or PixiJS where appropriate.
- Reuse rules, game data, configuration and assets across platforms; implement platform-specific rendering, input, audio, lifecycle and services with each platform's APIs.
- Mobile portrait and touch are the default; verify on real devices.
- Keep the project in this Monorepo and do not merge unverified work.

## Repository layout

- docs/: research, GDDs, acceptance criteria and production standards.
- games/: individual game implementations.
- shared/: reusable validated game modules and assets.
- templates/: game starters.
- portal/: published game catalogue.
- .github/workflows/: CI and deployment workflows.

## Game-first H5 and cross-platform development

H5 is a game, not a webpage. Build a playable game with scenes, state, input, rendering, animation, audio and feedback. Reuse the game across H5, WeChat Mini Games, Douyin Mini Games and overseas platforms, but implement each platform's runtime-dependent features using its own supported APIs. Phaser browser code is not assumed to run unchanged in mini-game runtimes.
