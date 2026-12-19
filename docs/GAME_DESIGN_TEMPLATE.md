# Game Design Document

> Status: Draft  
> Game: [Working title]  
> Version: 0.1  
> Last updated: YYYY-MM-DD  
> Milestone: M0 / M1 / M2 / M3

## 1. Player promise

In one or two sentences, explain what the player will do, feel, discover, or achieve.

## 2. Target audience and context

- Primary audience:
- Play context / session length:
- Player motivation:
- Accessibility and device considerations:
- Evidence vs. hypotheses:

## 3. Market and reference research

| Reference | Audience / appeal | Relevant mechanic or experience | Opportunity / differentiation | Source/date |
| --- | --- | --- | --- | --- |
| | | | | |

Do not copy a reference's complete identity. Explain what is being learned.

## 4. Core loop and game state

- Core loop:
- Player decisions:
- Main game states and transitions:
- Session start / end / retry:
- State diagram or flow link:

## 5. Core mechanic and rules

- Player actions:
- Game state:
- Rules and constraints:
- Scoring / resources:
- Success condition:
- Failure condition:
- Recovery / retry:
- What makes the mechanic interesting:
- Edge cases and deterministic examples:

## 6. Controls and interaction

| Input | Action | Feedback | Target device |
| --- | --- | --- | --- |
| | | | |

Specify touch-first interaction and secondary keyboard/gamepad behavior where relevant.

## 7. Progression, content and difficulty

Describe levels, goals, pacing, difficulty changes, scoring, rewards, unlocks and balancing. Identify measurable hypotheses and how difficulty will be tested.

## 8. Platform and technical decision

- Primary release platform:
- Secondary platforms:
- H5 validation needed? Why / why not:
- Candidate runtime/engine and evidence:
- Portable game-core candidates:
- Platform-specific systems:
- Data/config format:
- Save/persistence:
- Performance/package budgets:
- Main technical risks and spike plan:

## 9. Visual concept and art direction (M1 required)

- Genre/emotional tone:
- 3–5 style keywords:
- Anti-references (what it must not resemble):
- Reference board:
- Approved gameplay key-screen path:
- Camera/view and composition:
- Palette roles:
- Typography:
- Shape/material/lighting rules:
- Playfield/HUD/control layout:
- Character/object visual states:
- Animation/FX storyboard:
- Audio cue sheet:
- Asset inventory:
- Placeholder assets and removal deadline:

M1 visual approval is required before broad implementation. See [Visual Art Direction Standard](production-standards/VISUAL_ART_DIRECTION.md) and [AI Asset Pipeline](production-standards/AI_ASSET_PIPELINE.md).

## 10. UX, mobile and accessibility

Describe onboarding, instructions, readability, feedback, pause/restart, reduced motion, safe areas, target screen sizes, thumb reach and interruption/resume behavior.

## 11. Risks and assumptions

| Assumption / risk | Impact if wrong | How to test | Evidence / result |
| --- | --- | --- | --- |
| | | | |

## 12. Acceptance criteria

Separate automated assertions from human judgment.

### Automated
- [ ] Core rules and state transitions
- [ ] Invalid/boundary inputs
- [ ] Touch/player interaction and visible outcomes
- [ ] Viewport/safe-area/overflow
- [ ] Build and performance budgets
- [ ] Visual fixtures and regression review

### Human evaluation
- [ ] Player understands goal and controls
- [ ] Visual direction is coherent and readable
- [ ] Core actions feel responsive and satisfying
- [ ] Pacing, challenge and reward are appropriate
- [ ] Real-device playtest recorded
- [ ] Release decision recorded

## 13. Playtest record

| Date | Non-identifying player profile | Device/browser | Observation | Impact | Proposed change |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## 14. Decisions and open questions

Record decision, date, rationale, alternatives considered, evidence and unresolved questions.
