# Project Charter

## Mission

Discover and validate a low-cost, repeatable way to produce complete, engaging small games using web ChatGPT as the primary creative and engineering agent, GitHub as the durable project workspace, and GitHub Actions as the deterministic execution and delivery layer.

The lab is judged by the quality of shipped player experiences and the evidence gathered from them—not by the number of tools integrated, lines of code written, or demos generated.

## Product thesis

A meaningful class of small games is primarily driven by explicit rules, state, player choices, feedback, and progression. These elements are suitable for a workflow in which:

- ChatGPT researches the audience, studies references, develops concepts, specifies mechanics, implements features, and analyzes test results.
- GitHub stores the canonical source: product decisions, design documents, code, assets, levels, tests, and work status.
- GitHub Actions executes repeatable checks, simulations, builds, publishing, and artifact archival.
- People evaluate subjective qualities such as fun, clarity, pacing, emotional response, and willingness to replay or share.

The thesis is promising, not yet proven. A first complete game must validate it.

## Non-goals

At this stage, the lab is not intended to:

- Build a universal game engine or large game-production platform.
- Compete with asset-heavy 3D studios or animation pipelines.
- Depend on paid generative services as a default production requirement.
- Treat a successful build or passing unit tests as proof of fun.
- Optimize for monetization before there is evidence of player value.
- Expand into many genres before one focused experiment is complete.

## Production architecture

### 1. Game design layer

Define the audience, player promise, core loop, actions, state model, rules, progression, difficulty, scoring, and failure/recovery paths. Keep rules explicit enough to test.

### 2. Presentation layer

Provide the visual and audio language: layout, background, characters, icons, effects, sound, and typography. Prefer a coherent art direction and reusable/procedural assets when they meet the quality bar. Request or create additional assets only when there is a clear gap that code alone cannot solve efficiently.

### 3. Experience layer

Implement responsive controls, input feedback, pacing, onboarding, readability, accessibility basics, and a satisfying rhythm of challenge and reward. This layer connects mechanics and presentation into a product.

### 4. Verification and delivery layer

Automate deterministic checks, level validation, simulations, regression tests, browser tests, builds, and publishing. Maintain a playable release artifact and record its source revision.

## Division of responsibilities

| Capability | Web ChatGPT | GitHub | GitHub Actions | Human |
| --- | --- | --- | --- | --- |
| Research and synthesis | Lead | Store sources and notes | Optional scheduled collection | Validate audience insight |
| Concept and game design | Lead | Version decisions and specifications | Run structured validators | Approve direction and judge appeal |
| Implementation | Lead with repository tools | Store code and assets | Build and test | Review meaningful changes |
| Rule verification | Design tests and diagnose | Store test cases | Execute repeatably | Decide whether coverage reflects real play |
| Experience evaluation | Analyze observations | Store playtest records | Produce test builds | Play, observe, and give feedback |
| Release | Prepare and inspect | Version release source | Build and publish | Accept the deliverable |

## Workflow

1. **Discover:** identify a target audience, unmet desire, comparable games, and a plausible reason this game should exist.
2. **Choose:** compare concepts against player value, distinctiveness, scope, feasibility, and testability. Record why one concept wins.
3. **Specify:** write a concise game design document with player promise, core loop, controls, rules, states, progression, art direction, and acceptance criteria.
4. **Prototype:** build the smallest playable slice that tests the riskiest mechanic. Avoid polishing unvalidated assumptions.
5. **Complete:** turn the validated slice into a coherent, bounded game with onboarding, feedback, progression, and full start-to-finish flow.
6. **Verify:** automate rules, edge cases, level constraints, regressions, and browser behavior.
7. **Playtest:** observe real players. Record confusion, engagement, drop-off, delight, replay intent, and concrete defects.
8. **Iterate:** prioritize changes based on observed player impact, not implementation convenience.
9. **Release:** publish a stable browser build and preserve the source revision, test results, and release notes.
10. **Learn:** document what worked, what failed, what can be reused, and whether the production thesis gained or lost support.

## Quality gates

### Concept gate
- A specific audience and player need are described.
- The player promise is clear and compelling.
- The core mechanic is distinctive enough to test.
- Comparable products and differentiation are documented.
- Scope fits a small, complete experiment.

### Playable-slice gate
- The central mechanic can be experienced without developer intervention.
- Controls and feedback are understandable.
- The prototype tests the main design risk.
- Known limitations and next decisions are explicit.

### Release gate
- The game has a complete start, play, success/failure, and restart path.
- The intended controls work on target devices.
- Rules and important edge cases have automated coverage.
- Browser-level smoke tests pass.
- Visual hierarchy, feedback, and instructions are coherent.
- A published build is accessible and tied to a source revision.
- Human playtest evidence is recorded; unresolved issues are visible.

## Verification strategy

Automate what can be objectively specified:

- State transitions, legal actions, win/loss conditions, scoring, and resource changes.
- Boundary conditions, invalid inputs, and restart behavior.
- Level solvability, constraints, and solution uniqueness when relevant.
- Simulated playthroughs, difficulty distributions, completion rates, and resource balance.
- Regression tests for previously fixed defects.
- Browser interaction, layout, and build smoke tests.

Do not use automation as a substitute for subjective evaluation. Human playtesting is required to assess fun, clarity, pacing, accessibility, and emotional impact.

## Technology policy

- Prefer free, open-source, and low-cost tools for experiments.
- Select technology based on the game requirements; do not force a stack onto every project.
- For browser 2D games, Phaser with JavaScript or TypeScript is a candidate, not a mandate.
- Use Playwright or equivalent browser automation where it adds meaningful coverage.
- Use GitHub Actions for repeatable CI, builds, publishing, and artifact retention.
- Add external models or services only when a demonstrated quality or productivity gap justifies them.
- Keep the architecture small until a shipped experiment proves what should be generalized.

## Project management and records

Repository documents are the source of truth. Avoid requiring GitHub Issues or Projects for routine task tracking.

For each experiment, maintain:
- A short scope and current status.
- Decision records for meaningful product or architecture choices.
- A game design document.
- A concise work log with completed, current, and blocked work.
- Test and playtest evidence.
- Release notes and known limitations.

Update these records when a milestone changes state. Keep them concise and useful to a human reader.

## First experiment

The first experiment should be a small browser-based 2D game, primarily rule- and interaction-driven, with limited asset demands. The first selected experiment is a 2048-style number-merging puzzle, chosen for bounded scope and deterministic rule testing. This is an engineering workflow experiment, not yet a validated commercial opportunity.

The first game must be complete enough to test whether this workflow can produce something people enjoy—not just whether it can produce code that runs.

## Success measures for the lab

The first experiment should answer:

1. Can the workflow produce a complete, polished-enough game with a controlled scope?
2. Can core behavior and important edge cases be tested automatically?
3. Can a new version be rebuilt and published reliably from GitHub?
4. Can human playtesting identify concrete improvements?
5. Does the resulting game deliver enough player value to justify further development?
6. Which parts of the workflow are genuinely reusable across future games?

Only generalize the production system after the experiment provides evidence.

## Operational production workflow

The detailed, mandatory M0–M8 production sequence, milestone evidence and PR checklist are maintained in [Production Workflow](docs/production-process/PRODUCTION_WORKFLOW.md). Every new game must complete M0 discovery and M1 design/visual approval before broad implementation. Visual direction and AI asset production follow [Visual Art Direction](docs/production-standards/VISUAL_ART_DIRECTION.md) and [AI Asset Pipeline](docs/production-standards/AI_ASSET_PIPELINE.md); milestone exits use the [Quality Gate Checklist](docs/production-process/QUALITY_GATE_CHECKLIST.md).

For this lab, ChatGPT in the web app is the creative/engineering workspace; the monorepo is the source of truth; GitHub Actions + Pages provide repeatable H5 build, test and playable review. H5 is the default validation target when useful, but not a mandatory intermediate for every release. The final target may be WeChat, Douyin or another platform, each with its own runtime implementation and official-tool/real-device acceptance.

## Game-first and cross-platform implementation principle

Every H5 deliverable is a **game, not a webpage**. Build it with game-oriented systems and presentation: scenes/states, game loop, input, rules, rendering, animation, audio, progression, and feedback. Choose a suitable code-first game framework such as Phaser or PixiJS when appropriate; do not default to website layouts or visual-editor workflows.

For WeChat Mini Games, Douyin Mini Games, and other targets, **reuse the game rather than blindly porting the H5 implementation**. Reuse the game design, rules, level/configuration data, art direction, assets, and genuinely platform-independent logic. Implement rendering, input, audio, loading, lifecycle, storage, ads, login, sharing, packaging, and other runtime-dependent features using each platform's supported APIs and idiomatic development approach. Phaser browser code is not assumed to run unchanged in a mini-game runtime.

Keep a small shared game core where dependencies truly permit it, and separate platform-specific runtime implementations. H5 is optional as a validation/distribution target, not a mandatory architecture or migration stage. When a domestic mini-game platform is the primary target, direct platform-first development is valid. See [Game-First and Cross-Platform Development Standard](docs/production-standards/GAME_FIRST_CROSS_PLATFORM.md).
