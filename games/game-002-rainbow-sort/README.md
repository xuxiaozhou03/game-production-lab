# Game 002 — 彩虹分装

Phaser 4 + TypeScript + Vite mobile-first H5 game.

## Run
`npm install`, `npx playwright install chromium`, `npm run dev`.

## Verify
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.

Rules are platform-independent in `src/core`; fixed levels and BFS proof tooling are in `src/levels`. Phaser owns H5 rendering/input, and Web Audio is isolated in `src/audio`. WeChat/Douyin builds require separate runtime adapters; this H5 bundle is not directly portable.

The current slice implements the approved five fixed levels, tube selection/pouring, undo, restart, one extra tube per run, synthesized sound feedback and win progression. Physical-device audio/haptics and art review remain release checks.
