# Platform Adaptation Template

Use one platform plan per game and per target runtime. Do not claim a generic cross-platform build.

## Game and target

- Game / version:
- Target platform:
- Primary or secondary target:
- Target runtime / SDK version:
- Official documentation reviewed (URLs and review date):
- Developer tool version:
- Intended devices / OS versions:

## Reuse map

| Game element | Shared source | Target adaptation | Notes |
| --- | --- | --- | --- |
| Rules and state | | | |
| Level/config data | | | |
| Art direction and source assets | | | |
| Audio source assets | | | |
| Algorithms | | | |

## Runtime implementation

| Capability | Target API / implementation | Fallback / limitation | Test evidence |
| --- | --- | --- | --- |
| Rendering and scene lifecycle | | | |
| Touch / input | | | |
| Audio | | | |
| Asset loading and packaging | | | |
| Save / storage | | | |
| Background / resume | | | |
| Network / login (if required) | | | |
| Ads / sharing / analytics (if required) | | | |
| Privacy / compliance | | | |

## Validation

- [ ] Official docs checked against target SDK version.
- [ ] Package size and resource constraints validated.
- [ ] Build succeeds in official developer tooling.
- [ ] Runtime tests cover startup, play, interruption/resume and exit.
- [ ] Core gameplay and edge cases pass.
- [ ] Performance/memory/loading measured on target hardware.
- [ ] Real device(s), OS, SDK and test date recorded.
- [ ] Unsupported behavior and platform differences documented.
- [ ] Release package, version and submission/review status recorded.

H5 Playwright evidence may support shared game-rule confidence but does not replace any platform-specific item above.
