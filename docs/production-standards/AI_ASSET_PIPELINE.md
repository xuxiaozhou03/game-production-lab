# AI-Assisted Game Asset Pipeline

**Status:** Mandatory workflow guidance for asset-producing games.

## 1. Asset brief first

Every generation request starts from an approved brief containing:
- game and asset identifier;
- in-game purpose and player-facing state;
- approved art-direction keywords and anti-keywords;
- subject, silhouette, camera/view, composition and focal point;
- palette, lighting, material and edge treatment;
- required aspect ratio, pixel dimensions, transparency and safe padding;
- animation/state variants and consistency constraints;
- target platform formats, texture limits and intended display size.

Do not generate a pile of unrelated images and attempt to retrofit a style afterward.

## 2. Generate in coherent batches

Generate a small style anchor first (key character/object or gameplay background). Approve it before generating related assets. Use the approved anchor and same visual constraints for variants. Keep source prompts and generation notes beside the asset inventory.

Separate:
- source artwork;
- cleaned/trimmed production export;
- platform-specific converted exports;
- runtime atlases/sprite sheets;
- generated previews and review captures.

Do not overwrite source art when creating optimized exports.

## 3. Asset inventory schema

For each asset record:
- stable ID and filename;
- type (background, character, prop, tile, icon, FX, audio, font);
- source/provenance and license/usage notes;
- dimensions, format, color mode and alpha;
- intended scene/state and scale;
- variants/animation frames;
- target platforms and conversion notes;
- status (briefed, generated, selected, cleaned, integrated, validated, retired).

## 4. Technical validation

Automate checks where possible:
- file opens and matches declared format;
- dimensions and aspect ratio within declared bounds;
- alpha channel exists when transparency is required;
- sprite sheet frame dimensions and counts are consistent;
- no accidental zero-byte or duplicate assets;
- file sizes and texture dimensions fit the game's budget;
- referenced assets exist and are included in build/package output.

Human review remains necessary for visual coherence, composition, artifacts, readability, consistency and appropriateness.

## 5. Audio assets

Specify event, duration, loudness/peak target, loop behavior, format, sample rate and fallback behavior. Avoid clipping and unnecessarily large files. Test actual playback after a user gesture on supported browsers and real devices. Mocks can verify that playback was requested, not that a speaker produced audible sound.

## 6. Platform exports

Preserve a canonical source asset where practical. Create target-specific compressed/resized variants and document conversion settings. Validate formats, alpha, audio codecs, package size, loading and memory in the actual target runtime. Do not assume a browser asset pipeline is accepted unchanged by mini-game platforms.
