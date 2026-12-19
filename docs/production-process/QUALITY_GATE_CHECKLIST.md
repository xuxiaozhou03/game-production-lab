# Game Milestone Quality Gate Checklist

Use this checklist at the end of each milestone. A gate is accepted only when evidence is linked and the reviewer records a decision.

## M0 — Concept
- [ ] Audience and player context are specific.
- [ ] Player promise and core loop are clear.
- [ ] Comparable games/references are documented with sources and dates.
- [ ] Differentiation is a testable hypothesis.
- [ ] Scope, primary platform and technical risks are explicit.

## M1 — Design and visual concept
- [ ] GDD includes rules, states, controls, progression and recovery.
- [ ] Phone orientation, viewport and safe areas are specified.
- [ ] Visual direction and anti-references are approved.
- [ ] Gameplay key screen depicts a real game state, not a marketing page.
- [ ] HUD, objects, motion and audio cue sheets exist.
- [ ] Asset inventory and placeholder policy are documented.
- [ ] Human visual approval recorded before full implementation.

## M2 — Playable vertical slice
- [ ] Core loop playable from launch without developer intervention.
- [ ] Touch controls and immediate response work on phone.
- [ ] Representative approved visual style is integrated.
- [ ] Core action has meaningful animation and audio/feedback.
- [ ] Main design risk has been tested and evidence recorded.
- [ ] Reviewer decision and known gaps recorded.

## M3 — Complete game
- [ ] Boot/loading, title/onboarding, gameplay and end/retry paths complete.
- [ ] Progression/content and settings/persistence are implemented as specified.
- [ ] No placeholder/debug visuals remain in release paths.
- [ ] Audio, visual and interaction feedback are coherent.
- [ ] Interruptions/background-resume behavior considered where relevant.

## M4 — Automated verification
- [ ] Rules, state transitions, edge cases and deterministic simulations pass.
- [ ] Typecheck/lint/build pass.
- [ ] Playwright tests real player inputs and visible game outcomes.
- [ ] Mobile viewport, touch, safe-area and overflow checks pass.
- [ ] Screenshot fixtures cover key game states.
- [ ] Visual regressions reviewed, not blindly ignored.
- [ ] Performance/loading budgets pass on representative profiles.
- [ ] CI artifacts and run links are retained.

## M5 — Human playtest
- [ ] Real phone/browser/device and test date recorded.
- [ ] Player can explain goal and controls after onboarding.
- [ ] Confusion, failure, delight, engagement and replay intent recorded.
- [ ] Critical/high-severity issues resolved or explicitly block release.
- [ ] Human owner approves subjective game feel and art direction.

## M6 — H5 release
- [ ] PR review and all required checks pass.
- [ ] Main commit and deployment run are recorded.
- [ ] Live Pages gameplay tests pass against deployed URL.
- [ ] Production screenshots/artifacts inspected.
- [ ] Real phone check recorded separately from emulation.
- [ ] Release notes and known limitations published.

## M7 — Platform release (repeat per platform)
- [ ] Official runtime/API documentation reviewed for the current release.
- [ ] Platform-specific renderer, input, audio, lifecycle and storage implemented.
- [ ] Ads/login/share/privacy/compliance only included as required and approved.
- [ ] Package/resource/subpackage constraints validated.
- [ ] Official developer tool build and runtime checks pass.
- [ ] Real target device test passes.
- [ ] Platform-specific release artifact, version and evidence recorded.

## Gate decision

- Game / version:
- Milestone:
- Reviewer:
- Decision: accepted / revise / blocked
- Evidence links:
- Remaining issues:
- Next milestone:
