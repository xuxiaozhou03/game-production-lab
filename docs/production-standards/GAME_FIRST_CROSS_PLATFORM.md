# Game-First and Cross-Platform Development Standard

**Status:** Project-wide mandatory production principle  
**Applies to:** Every game in Game Production Lab, including Web, WeChat Mini Games, Douyin Mini Games, and overseas platforms.

## 1. H5 means a game, not a webpage

The H5 deliverable is a playable game experience. It must be conceived and implemented with game-production thinking, not as a conventional website, landing page, dashboard, or content page.

- Use a game loop and game-oriented systems: scenes/states, input, rules, rendering, animation, audio, progression, feedback, pause/resume, and restart as appropriate.
- Make the game itself the primary interface. Do not add website navigation, marketing sections, explanatory page layouts, or portal-like UI inside the game unless the game design explicitly requires them.
- Select a suitable game framework or engine according to the gameplay and target devices. Phaser (JavaScript/TypeScript), PixiJS, other game frameworks, or a lightweight custom Canvas/WebGL implementation are all candidates; no single engine is mandatory.
- Prefer code-first workflows when practical. A visual editor is not a default requirement. Use an editor only when its concrete benefits justify the added workflow and migration cost.
- Treat browser capabilities as the H5 runtime/platform layer, not as a reason to design the product as a website.
- Keep mobile-first requirements mandatory: touch-first controls, phone-appropriate composition, safe areas, responsive game viewport, and performance on representative phones.

## 2. Reuse game design and assets; implement each platform in its native style

Cross-platform development does **not** mean copying the H5 implementation into every mini-game runtime, nor does it require one engine to run everywhere.

Reuse the parts that represent the game itself:

- Game concept, player promise, core loop, rules, balancing, level data, progression, and state model.
- Art direction and reusable visual/audio assets, with conversion or repackaging where required.
- Platform-independent algorithms and domain logic when they can be kept genuinely runtime-independent.
- Test cases, game specifications, configuration data, and design decisions.

Implement platform-dependent parts according to the target platform's supported runtime, APIs, conventions, and review requirements:

- Rendering, scene lifecycle, input/touch handling, audio, asset loading, storage, networking, ads, login, sharing, analytics, and application lifecycle.
- Build configuration, resource packaging, subpackages, startup flow, privacy/compliance integration, and release process.
- UI composition and interaction details where platform conventions or technical constraints differ.

For example, an H5 build may use Phaser for rendering and input. A WeChat Mini Game build may use WeChat Mini Game APIs and a suitable native rendering/runtime approach. The WeChat version should be implemented for WeChat's runtime; Phaser browser code is not assumed to run unchanged there.

## 3. Architecture: share stable core, separate runtime adapters

Use the lightest architecture that enables real reuse. A typical separation is:

- **Game Core:** rules, state transitions, scoring, progression, deterministic logic, and platform-independent configuration.
- **Assets and Data:** source art/audio, exported platform variants, levels, localization, and balance data.
- **Platform Runtime:** rendering, input, audio, lifecycle, storage, ads, login, sharing, analytics, and packaging.
- **Tests:** core unit tests plus platform-specific integration and interaction tests.

Do not create speculative abstraction layers. Share a module only when its dependencies and runtime assumptions are truly compatible. If a platform requires a different implementation, keep the behavior consistent while writing the implementation in the platform's idiomatic way.

## 4. Platform-first decision process

At project kickoff:

1. List the intended release platforms, with the primary platform identified.
2. Choose the first implementation target based on player value, engine/runtime support, development speed, and total porting cost—not habit.
3. Choose the H5 engine/framework only if an H5 build is useful to validate, distribute, or prototype the game.
4. Identify which rules, data, assets, and algorithms can be reused, and which runtime features need separate implementations.
5. Verify current official platform documentation and runtime constraints before choosing APIs or promising compatibility.
6. Build a small technical spike for high-risk platform features before investing in a full port.

Web is a useful target, but it is neither a mandatory intermediate step nor the architecture that dictates all other versions. If WeChat or Douyin is the clear primary target and direct platform development is more efficient, build that platform version first.

## 5. Porting and acceptance requirements

A port is a platform-specific implementation of the same game, not a claim that the original H5 bundle runs everywhere.

For each target platform:

- Map the shared game rules and assets to the target runtime.
- Replace browser-only APIs with supported platform APIs.
- Verify asset formats, loading, memory, package size, audio, touch input, lifecycle, persistence, and performance.
- Implement platform services such as ads, login, sharing, and analytics only when required and approved.
- Test in the platform's official developer tools and on real target devices.
- Record differences, unsupported features, test evidence, and release limitations.

Do not claim a platform port is complete based only on H5 browser tests or successful compilation. A platform-specific runtime test is required.

## 6. Decision rule

**Reuse the game; adapt the implementation.** Preserve the player's intended experience and game rules while using the implementation patterns and APIs best suited to each platform.

Related standards: [Mobile-First Production Standard](MOBILE_FIRST.md).
