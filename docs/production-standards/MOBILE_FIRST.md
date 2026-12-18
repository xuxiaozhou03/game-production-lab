# Mobile-First Production Standard

**Status:** Project-wide mandatory standard  
**Applies to:** Every game produced in Game Production Lab, regardless of genre, engine, or release platform.

## 1. Product principle

Every game is designed for mobile devices first. Mobile is the primary product experience, not a responsive afterthought or a secondary port.

The default target is a phone in portrait orientation. A game may choose landscape or a different device class only when its core mechanic genuinely requires it; document that exception in the game's design specification before implementation.

## 2. Design and interaction

- Design the primary gameplay loop around touch input: tap, drag, swipe, multi-touch, or virtual controls as appropriate.
- Make essential actions comfortable to perform with fingers and, where practical, one hand.
- Use sufficiently large touch targets, clear hit areas, readable text, and strong visual feedback.
- Do not rely on hover states, keyboard shortcuts, or precision mouse movement for essential gameplay.
- Prevent accidental page gestures, text selection, and native browser drag behavior only within the active game interaction area; preserve normal page behavior elsewhere.
- Provide accessible alternatives where practical, such as keyboard operation and semantic controls for browser games.
- Respect system reduced-motion preferences and avoid unnecessary input-blocking animations.

## 3. Layout and device adaptation

- Portrait orientation is the default.
- Adapt to common phone widths, heights, pixel densities, and aspect ratios; do not assume one fixed device size.
- Keep essential gameplay, status, and primary controls visible and usable without horizontal scrolling.
- Account for safe-area insets on notched and full-screen devices.
- Handle viewport resizing, browser chrome changes, and virtual keyboards without losing essential controls or corrupting game state.
- Treat tablets, desktop browsers, and landscape layouts as secondary compatibility targets unless a game's documented design justifies otherwise.
- Do not shrink text or touch targets below usable sizes merely to fit a layout; reflow the composition instead.

## 4. Performance and loading

- Set practical budgets for initial download, memory, rendering work, and runtime performance based on the target game and distribution platform.
- Test on representative mid-range and lower-end phones, not only high-end development devices.
- Avoid unnecessary large assets, expensive per-frame work, excessive particles, and avoidable allocations.
- Use compressed, correctly sized assets and load nonessential content progressively when appropriate.
- Keep startup, input response, transitions, and recovery from background/resume responsive.

## 5. Platform strategy

Choose the implementation stack based on the intended mobile distribution targets and the game's requirements.

- **Mobile Web:** validate in real mobile browsers, including touch behavior, viewport handling, safe areas, loading, and browser lifecycle.
- **WeChat Mini Games:** assess the current Cocos Creator/runtime support, WeChat APIs, package limits, storage, ads, sharing, login, review, and lifecycle requirements.
- **Douyin Mini Games:** assess the current engine/runtime support, platform APIs, package and performance limits, ads, sharing, storage, review, and lifecycle requirements.
- **Overseas mobile distribution:** assess the target stores/platforms, localization, analytics, advertising and payment rules, privacy, regional compliance, and loading performance.
- **Desktop/Web compatibility:** support it when economical, but do not let desktop conventions dictate the primary mobile UX.

Do not assume one engine or one packaging route is appropriate for every game. Evaluate Phaser, Cocos Creator, PixiJS, native web technologies, and other viable options against the actual target platforms.

## 6. Testing and acceptance

Mobile behavior is the first acceptance gate for every game.

At minimum, the test plan must cover:

1. Common phone portrait viewports and at least one narrow/short viewport.
2. Touch operation for every essential gameplay action.
3. Layout fit, readable text, reachable controls, and absence of horizontal overflow.
4. Safe-area and viewport-resize behavior where relevant.
5. Accidental page scrolling, pull-to-refresh, text selection, and browser-native gestures during gameplay.
6. Input cancellation, interruption, background/resume, and repeated input where relevant.
7. Startup and runtime performance on representative mobile hardware.
8. Core gameplay, win/loss, restart, and persistence flows on mobile.

Use Playwright mobile emulation and touch/pointer tests for repeatable CI coverage. Emulation is not a substitute for final testing on real phones and target mini-game developer tools. Record the devices, browsers, platform runtimes, test results, and known limitations.

Desktop tests are secondary compatibility coverage unless desktop is explicitly part of the game's primary product definition.

## 7. Project workflow requirements

For every new game:

- Record the primary phone orientation and target distribution platforms during project selection.
- Include mobile interaction, layout, performance, and platform constraints in the GDD and acceptance criteria before implementation.
- Select the engine based on target platform support and migration cost.
- Build and test the core player journey on mobile before polishing secondary desktop layouts.
- Keep platform-specific APIs behind focused adapters when doing so reduces real porting cost; avoid speculative abstraction.
- Do not mark a game ready to release until its mobile acceptance criteria and target-platform checks have been completed.

## 8. Exceptions

An exception must be justified by the actual gameplay or distribution requirement, recorded in that game's GDD, and approved before implementation. An exception does not silently change the project-wide default for other games.


## 9. Game-first H5 and platform-specific implementation

Mobile-first does not mean building a responsive website. An H5 game must be designed and implemented as a game, using game-oriented rendering, input, state, and feedback systems. Choose a suitable framework (for example Phaser or PixiJS) or a lightweight custom game runtime based on the actual game.

When adapting to WeChat Mini Games, Douyin Mini Games, or other platforms, reuse the game rules, data, art direction, and assets where practical, but implement runtime-dependent features using the target platform's supported APIs and idioms. Do not assume H5 browser code or a browser game engine will run unchanged in a mini-game runtime.

See [Game-First and Cross-Platform Development Standard](GAME_FIRST_CROSS_PLATFORM.md) for the full project-wide requirements.
