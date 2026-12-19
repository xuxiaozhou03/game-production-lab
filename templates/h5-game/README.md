# H5 Game Starter — Runnable Phaser 4 project

This is an executable, mobile-first H5 game starter, not just an architecture specification. It contains a small replaceable tap-target example to demonstrate scene flow, touch/pointer input, game feedback, deterministic E2E interaction and screenshot artifacts. Replace the example mechanic and art direction when starting a real game.

## Run locally

```bash
npm install
npx playwright install chromium
npm run dev
```

Open the local Vite URL on a phone or desktop browser. The game is rendered by Phaser on a canvas; this is not a website UI template.

## Verify

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
# Full local gate sequence:
npm run test:ci
```

Playwright runs desktop Chromium and Pixel 7 emulation projects. It verifies the title scene, starts a game, hits targets through pointer input on desktop and touchscreen taps in mobile emulation, reaches the result scene, and checks a narrow viewport. A PNG pixel-content smoke assertion checks that title, gameplay and result canvases contain visible non-uniform rendered content, guarding against blank/black frames. It captures title, gameplay and result screenshots under `test-results/visual/`; CI uploads these with the Playwright report and traces.

This is a visual smoke check, not pixel-baseline regression comparison or subjective art approval. Emulation is not physical-device certification. Test touch, audio, safe areas, lifecycle, performance and readability on actual target phones before release.

## Replace the example

1. Complete M0/M1 design and visual approval before expanding implementation.
2. Replace the example scenes in `src/main.ts` with the game's own scene modules.
3. Put deterministic rules/state in `src/core/` when they can remain independent of Phaser/browser APIs.
4. Put source art and optimized runtime exports under `assets/source` and `assets/runtime`; maintain `assets/manifest.json`.
5. Add unit tests for game rules and E2E tests for player-visible outcomes.
6. Extend screenshot states and performance budgets for the real game.
7. Implement platform-specific runtime adapters separately for WeChat, Douyin and other targets.

## Current example loop

Title → tap a target ten times → result → play again. The example is intentionally disposable; it is not a prescribed game genre or art direction.

## CI

The repository workflow `.github/workflows/h5-starter.yml` runs typecheck, unit tests, production build and Playwright desktop/mobile-emulation tests when this template changes. It uploads screenshots and traces as workflow artifacts.

See the production process and acceptance standards in `../../docs/production-process/` and `../../docs/production-standards/`.
