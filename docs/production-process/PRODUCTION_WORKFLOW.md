# Small-Game Production Workflow

**Status:** Mandatory project workflow  
**Operating model:** Web ChatGPT + one GitHub monorepo + GitHub Actions + GitHub Pages for H5 validation, followed by native target-platform delivery.

## Product principle

The deliverable is a complete, enjoyable game—not a website, dashboard, code sample, or green CI badge. H5 is the default first validation target when useful, but it is not a mandatory technical bridge to every platform. If WeChat, Douyin, or another platform is the primary target and a direct implementation is more efficient, use that platform first.

## Responsibilities

| Participant | Owns |
| --- | --- |
| ChatGPT in the web app | Research, concept options, GDD, art direction, asset briefs/generation, implementation, test analysis, documentation and PR preparation |
| AI image/audio production | Original game-ready art and audio assets under the approved art direction |
| GitHub monorepo | Canonical code, decisions, GDDs, assets, test cases, platform adapters, release evidence |
| GitHub Actions | Deterministic checks, browser automation, build, packaging, deployment, artifact retention |
| GitHub Pages | H5 playable preview/release and shared game catalogue |
| Human reviewer/player | Approve creative direction; judge clarity, feel, fun, quality and real-device behavior |

## Milestones and exit gates

### M0 — Discover and select
**Deliver:** audience hypothesis, player need, reference-game study, concept comparison, scope, target platforms and primary platform.

**Exit gate:** clear player promise; plausible differentiation; bounded scope; largest design/technical risks identified. Record evidence separately from assumptions.

### M1 — Game design and visual concept
**Deliver:** GDD, core-loop/state diagram, control map, win/loss/retry flow, mobile composition, art direction, visual references, palette/type/material rules, animation/audio direction, asset inventory, one representative key-art/gameplay screen.

**Exit gate:** human approval of the visual direction before full gameplay implementation. A visual concept is a design artifact, not a claim that the game already works. Do not use generic website UI as the game screen.

### M2 — Risk spike and playable vertical slice
Build the smallest end-to-end slice that proves the riskiest mechanic. It must be playable on a phone and include representative final-direction visuals, input, game response, at least one meaningful animation and appropriate audio/feedback. Use placeholder art only when explicitly labelled and time-boxed.

**Exit gate:** the core loop can be played without developer intervention; controls and feedback are understandable; the riskiest assumption has evidence; human reviewer accepts the slice.

### M3 — Complete game
Implement the agreed bounded scope: boot/loading, title/onboarding, gameplay, progression/levels as applicable, pause/resume, success/failure, retry, settings and persistence where required. Finish visual/audio assets and feedback. Keep rules/configuration separable from platform services where real reuse exists.

**Exit gate:** complete start-to-finish player journey; no critical gameplay or presentation blockers; content and assets accounted for.

### M4 — Quality verification
Run deterministic rules/unit tests, simulation/balance checks where relevant, asset/config validation, typecheck/lint, production build, Playwright gameplay tests, mobile viewport/touch tests, visual screenshot checks and performance checks.

**Exit gate:** all required automated checks pass; failures are fixed rather than waived silently; test artifacts and known limitations are recorded.

### M5 — Human playtest and iteration
Observe representative players on real phones. Record task success, confusion, time-to-understand, engagement, frustration, delight, replay intent and device/browser. Fix issues by player impact, not implementation convenience. Repeat until the release bar is met.

**Exit gate:** playtest evidence reviewed; no unresolved critical/high-severity issues; product owner accepts subjective quality.

### M6 — H5 release
Merge through PR after required gates. Build and deploy Pages from main. Run live-production Playwright against the deployed URL; inspect screenshots and release metadata; verify the deployed source revision. Keep release notes and known limitations.

**Exit gate:** production smoke and live interaction pass; release revision is traceable; manual phone check is recorded. A successful build alone is not a release acceptance.

### M7 — Platform adaptation and delivery
For each target (WeChat, Douyin, other mini-game runtime, mobile web/store), create a platform-specific implementation plan. Reuse GDD, rules, level/config data, art direction, assets and portable algorithms. Reimplement renderer, input, audio, loading, lifecycle, storage, ads, login, sharing, packaging and compliance with the target platform's supported APIs.

**Exit gate:** official developer-tool validation and real-device testing on each target; package/performance/lifecycle/service checks complete; platform release artifact and evidence recorded. H5 browser tests do not certify native mini-game compatibility.

### M8 — Learn and reuse
Record what players did, what changed, production time/cost, defects, reusable components and platform-specific lessons. Promote a pattern into shared code/templates only after it has proven useful in a shipped experiment.

## Required evidence by gate

| Gate | Required evidence |
| --- | --- |
| M0 | Research links, concept decision and platform choice |
| M1 | Approved GDD, reference board, visual direction, key screen and asset list |
| M2 | Playable build, slice test notes, short capture/screenshots and reviewer decision |
| M3 | Complete feature checklist and content/asset inventory |
| M4 | CI run links, test results, screenshots, performance notes and known issues |
| M5 | Non-identifying playtest records and prioritized changes |
| M6 | PR, main commit, Pages deployment run, production test artifacts and phone check |
| M7 | Per-platform implementation matrix, official-tool/device evidence and release package |
| M8 | Retrospective and explicit reuse decisions |

## Working rules

1. One monorepo; inspect the actual tree and files before editing. Never overwrite existing work based on assumptions.
2. Keep game code, assets, rules/config and platform adapters distinct where this reduces real change cost.
3. Every new game begins with M0/M1; no full implementation before the visual direction is approved.
4. Build a playable vertical slice before broad content production.
5. Every PR states player-visible change, test evidence, screenshots/video where relevant, risks and remaining manual checks.
6. CI must test actual rendered gameplay outcomes, not just page load or canvas existence.
7. Visual regression is a signal for review, not an automatic substitute for human art direction.
8. Emulation is CI coverage, not real-device certification.
9. Never claim sound, vibration, performance or platform compatibility based only on mocks or compilation.
10. Update README, project worklog, game worklog and release status when facts change.
11. Keep Game 001 frozen unless a correctness/security/build defect requires a narrowly scoped fix.
12. No game is published in the portal until its release gate is accepted.

## Suggested PR checklist

- [ ] Scope is tied to an approved milestone.
- [ ] Player-visible behavior and affected platforms are described.
- [ ] GDD/design decisions and asset inventory are updated.
- [ ] Phone-first screenshots are attached for visual changes.
- [ ] Rules/unit tests and real interaction E2E cover the change.
- [ ] Typecheck, build, browser tests and required quality gates pass.
- [ ] Visual differences are reviewed at representative phone sizes.
- [ ] Real-device checks and unsupported features are honestly recorded.
- [ ] Docs/worklogs/status reflect the actual result.
