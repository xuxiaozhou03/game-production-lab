# Visual Art Direction and Game Feel Standard

**Status:** Mandatory for every new game  
**Purpose:** Prevent the default output from looking like a generic webpage with game mechanics embedded in it.

## 1. Define a coherent visual identity before implementation

The M1 visual concept must specify:

- Genre and emotional tone (arcade, cozy, tactical, playful, mysterious, premium, etc.).
- 3–5 visual keywords and explicit anti-references (what it must not look like).
- Camera/view, composition, focal hierarchy and playfield framing.
- Palette with background, primary, secondary, accent, danger and success roles.
- Typography hierarchy and numeric readability.
- Shape language, materials, lighting, depth and outline/shadow rules.
- Character/object design and visual states.
- HUD and controls integrated into the game's art direction.
- Motion language: easing, duration ranges, anticipation, impact, recovery and transitions.
- Audio identity: ambience/music, action, reward, error and state-change sounds.
- Accessibility constraints: contrast, color independence, text scale and reduced motion.

Do not select a style by adding gradients, shadows or rounded cards to a generic page. The game world/playfield must be the primary visual focus.

## 2. Required concept deliverables

Before M2 implementation, store in the game folder or linked design folder:

1. Reference board with source links and notes on what is being learned (not copied).
2. One approved gameplay key screen at the intended phone aspect ratio.
3. Palette/type/material mini style guide.
4. HUD/control layout and safe-area notes.
5. Character/object/tile/obstacle visual states.
6. Animation/FX storyboard for the core loop.
7. Audio cue sheet.
8. Asset inventory with source, dimensions, format, transparency and usage.
9. A list of unresolved visual risks and placeholder assets.

A single attractive poster is not enough: the key screen must communicate the actual playable state and hierarchy.

## 3. Game feel is a designed system

For every important player action, specify:

- Input acknowledgement (immediate visual/tactile response).
- Motion (travel, anticipation, impact, settle).
- State change clarity (what changed and why).
- Reward or consequence (score, particles, sound, haptic where supported).
- Recovery (invalid action, interruption, undo/retry where applicable).

Avoid effects that obscure the board, delay input unnecessarily, reduce readability or harm low-end performance. Respect reduced-motion settings. Avoid relying on sound or color alone to communicate essential state.

## 4. Asset quality requirements

- Every asset has a clear in-game role and approved art-direction match.
- Use consistent camera, perspective, lighting, scale, edge treatment and material language.
- Generate clean source assets; do not bake text, UI labels, counters or important game state into images unless intentionally part of the artwork.
- Keep transparent assets genuinely transparent; inspect edges and padding.
- Export at intended display scale and density; avoid needlessly oversized textures.
- Prefer sprite sheets/atlases where they improve loading and batching, while retaining editable source assets.
- Include licensing/source notes and generation provenance where relevant.
- Check crop, contrast, visual clutter, seams, alpha halos, compression and device readability.

## 5. Visual review

Review the same game state at:
- narrow/short phone portrait,
- common phone portrait,
- tall phone portrait,
- one tablet/desktop compatibility size where relevant.

Capture consistent states: boot/loading, title, first gameplay, active interaction, reward/merge/hit, pause, success, failure and restart. For each compare composition, legibility, safe areas, clipping, asset consistency and visual feedback.

Automated screenshot comparison should use stable fixtures/seeds and controlled viewport/device scale. Pixel diffs can flag regressions but must be reviewed; dynamic effects may require masks or tolerant thresholds.

## 6. Release quality bar

A release candidate must not contain:
- placeholder blocks or debug visuals presented as finished art,
- default browser buttons/forms as the primary game UI without an explicit design reason,
- inconsistent fonts/colors/materials,
- clipped or unreadable HUD,
- missing feedback for critical actions,
- effects that conceal important gameplay,
- broken safe-area composition,
- unreviewed visual regressions.

Human approval is required for art direction and overall game feel. Passing screenshot automation alone is insufficient.
