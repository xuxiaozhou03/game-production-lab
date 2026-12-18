# Work Log

## Current stage

**Stage:** First-game discovery complete; Game 001 selected; implementation not started.

## Milestones

| Milestone | Status | Acceptance evidence |
| --- | --- | --- |
| Establish lab mission and principles | Complete | README and PROJECT charter committed |
| Define reusable game design template | Complete | `docs/GAME_DESIGN_TEMPLATE.md` committed |
| Research candidate audiences and game opportunities | Complete (initial desk research) | `docs/RESEARCH_GAME_001.md`; market evidence and limitations recorded |
| Select first game concept | Complete (engineering experiment) | 2048 selected for bounded scope and deterministic testability; rationale in research note |
| Write Game 001 design document | In progress | Completed GDD based on design template |
| Build first playable slice | Not started | Browser-playable prototype and test results |
| Complete, playtest, and release first game | Not started | Release build, automated checks, and human playtest record |
| Review and generalize production workflow | Not started | Retrospective with evidence-backed reusable practices |

## Current decisions

- Focus first on a small, complete browser-based 2D game.
- Prioritize rule- and interaction-driven gameplay over asset-heavy animation or 3D.
- Game 001 is a 2048-style number-merging puzzle, selected as an engineering workflow test rather than a validated commercial opportunity.
- Use original implementation and presentation; do not copy protected branding, art, music, code or exact UI assets.
- Keep the initial scope small: core rules, keyboard/touch input, score, win/loss, restart, best-score persistence, automated tests and Web release.
- Defer accounts, ads, payments, multiplayer and elaborate meta progression.
- Water Sort is the leading candidate for Game 002 after Game 001 passes the release gate.
- Keep the repository as the source of truth; do not require GitHub Issues for routine tracking.
- Prefer free, open-source, and low-cost tooling until a quality gap justifies alternatives.

## Next action

Complete the Game 001 design document, then inspect the repository's current dependency and deployment conventions before creating the game directory and implementation.

## Update convention

When a milestone changes, update its status and link the relevant evidence. Record blockers and the next concrete action. Keep entries factual and concise.
