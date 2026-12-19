# H5 Game Starter Template — Specification

This folder defines the intended reusable starter contract. It is not a claim that a complete runnable starter implementation already exists. Promote executable starter code here only after it has been extracted from a real game, tested and shown to reduce delivery cost.

## Intended baseline

- Mobile-first portrait canvas/game viewport by default.
- A game engine selected for the game (Phaser is the current H5 candidate, not a universal mandate).
- TypeScript where it improves maintainability.
- Explicit Boot/Preload/Menu/Gameplay/Pause/Result scenes or equivalent state flow.
- Game loop and input handled by the game runtime, not a website component tree.
- Runtime-independent rules/configuration separated from renderer and browser APIs where useful.
- Asset manifest with source files and optimized runtime exports.
- Audio service that handles user-gesture unlock, mute and platform limitations.
- Save service behind a narrow interface.
- Responsive viewport, safe areas, reduced-motion behavior and performance budgets.
- Deterministic fixtures/seeds for tests, disabled in production.

## Expected project shape

```text
game-name/
  design/
    GDD.md
    ART_DIRECTION.md
    ACCEPTANCE.md
    PLAYTESTS.md
  assets/
    source/
    runtime/
    audio/
    manifest.json
  src/
    core/          # portable rules/state/config only
    runtime/
      h5/          # browser-specific renderer/input/audio/storage
    scenes/
    services/
  tests/
    unit/
    e2e/
    visual/
  package.json
  README.md
```

Adapt the structure to the game; do not create empty abstraction layers just to match this tree.

## Required scripts (adapt names to the chosen stack)

- typecheck
- unit tests
- production build
- browser E2E against development server
- browser E2E against production build
- visual fixture capture / comparison
- aggregate CI command

## Acceptance requirements

See [Production Workflow](../../docs/production-process/PRODUCTION_WORKFLOW.md), [Quality Gate Checklist](../../docs/production-process/QUALITY_GATE_CHECKLIST.md), and [Mobile-First Standard](../../docs/production-standards/MOBILE_FIRST.md).

A template is considered reusable only after a second game has used it successfully and the retrospective identifies which parts were genuinely reusable.
