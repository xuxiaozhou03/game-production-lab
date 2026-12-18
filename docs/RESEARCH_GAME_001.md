# First Game Candidate Research

> Date: 2026-12-18
> Status: Initial desk research; candidate selection is an engineering experiment, not a commercial market validation.

## Objective

Choose a first small browser game that can validate the lab workflow end to end with low asset cost and a bounded scope. Compare candidates on implementation scope, testability, production learning, and available market signals.

## Market signals observed

| Signal | Evidence | Interpretation | Limitation |
| --- | --- | --- | --- |
| Puzzle remains a major casual-game category | AppMagic H1 2026 report summary: https://mobidictum.com/casual-games-mobile-marketing-report-h1-2026/ | Puzzle is a sensible category to study for a casual-game experiment. | Mobile IAP market data does not prove demand for a new web game. |
| Merge grew strongly in 2025 | AppMagic H1 2025 report summary: https://gamedevreports.substack.com/p/appmagic-mobile-casual-games-in-h125 and 2025 annual summary: https://mobidictum.com/appmagic-casual-games-report-2025-summary/ | Merge mechanics are commercially relevant, but successful products often require deeper progression and content. | Growth is concentrated; it does not imply an easy entry opportunity. |
| Block, Screw and Sort puzzle subgenres gained traction | AppMagic report summaries: https://gamedevreports.substack.com/p/appmagic-mobile-casual-games-in-h125 and https://mobidictum.com/appmagic-casual-games-report-2025-summary/ | Sorting and block puzzle mechanics merit follow-up experiments. | Subgenre performance varies by platform, geography and monetization model. |
| Specific puzzle titles have measurable US Android activity | Sensor Tower Q3 2025 puzzle overview: https://sensortower.com/blog/2025-q3-android-top-5-puzzle%20games-revenue-us-64bc1644e1714cfff1e615fc | Useful as reference evidence for studying puzzle presentation and competition. | Third-party estimates are not complete market data and are not directly transferable to web. |

## Candidate comparison

Scores are qualitative project estimates, not measured market metrics. 1 = weak, 5 = strong.

| Candidate | Scope control | Rule testability | Low asset dependency | Workflow learning | Market signal fit | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 2048 number merge | 5 | 5 | 5 | 5 | 3 | Excellent first pipeline test: grid state, input, merge rules, score, undo/restart and persistence. Needs original presentation or a small twist if later released publicly. |
| Water Sort | 4 | 5 | 4 | 5 | 4 | Strong follow-up: drag/touch, move validation, level data, solvability and progression. Sort puzzle market signal is relevant. |
| Stack Tower | 4 | 3 | 5 | 4 | 2 | Good arcade/input/animation test, but timing feel and physics-like alignment need human tuning. Market evidence gathered so far is weaker. |
| Parking puzzle | 3 | 5 | 4 | 5 | 3 | Strong grid/pathfinding test, but level authoring and solvability validation add scope. |
| Fruit merge | 3 | 4 | 3 | 4 | 4 | Useful collision/object lifecycle experiment, but balancing, physics feel and asset needs expand scope. |

## Recommendation

Select **2048 as Game 001**, with a deliberately bounded scope. This is a production-pipeline validation choice, not a claim that a generic 2048 clone has strong market differentiation or commercial potential.

### Why 2048 first

- Minimal asset requirements let us test the code, test, build and deployment pipeline before investing in AI art.
- The rules are deterministic and well suited to unit tests and simulated play.
- It exercises keyboard and touch input, game state, scoring, animations, persistence, responsive layout and restart flow.
- A complete version can be delivered with a tightly controlled feature set.

### Scope boundary for Game 001

Must have:
- 4x4 board and standard tile merge rules.
- Keyboard and swipe controls.
- Score and best score.
- Spawn logic, win and game-over detection.
- Restart and persisted best score.
- Responsive browser layout.
- Automated tests for movement, merging, spawn constraints, win/loss and restart.
- Browser smoke test, production build and published Web version.

Defer:
- Online leaderboard, accounts, ads, in-app purchases and multiplayer.
- Large level campaign, skins store and complex meta progression.
- Heavy AI-generated art; use original code-drawn tile visuals initially.

Originality guardrail:
- Reimplement the general number-merging mechanic independently.
- Do not copy another game's logo, branding, exact UI artwork, music, code or protected assets.
- If this becomes a public product rather than an internal workflow test, add a distinct player-facing twist and conduct a separate differentiation review.

## Next experiment

After Game 001 passes the release gate, build **Water Sort as Game 002** to test reusable input/UI patterns, level configuration, move validation, undo/hints and level solvability checks.

## Uncertainties

- Mobile-game market data is only a directional signal for browser games.
- No direct user playtest evidence exists yet.
- Commercial potential remains unvalidated until differentiation, acquisition, retention and monetization are tested.
