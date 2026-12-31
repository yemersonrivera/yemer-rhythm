# Mania engine pack plan

## Verified engine package interface

The pinned `sonolus-mania-engine@1.4.4` package exposes:

- `databaseEngineItem` (partial engine database item)
- `EngineConfiguration`
- `EnginePlayData`
- `EngineWatchData`
- `EnginePreviewData`
- `EngineTutorialData`
- `EngineThumbnail`
- `osuToMC(osu)`
- `mcToLevelData(mc, offset?)`

GitHub Actions confirmed that the pinned dependencies install and that the required Sonolus and Mania exports import successfully. The package-layout inspection also passed and identified the actual resolved files under `node_modules/sonolus-mania-engine/dist`.

## What the package actually contains

Inspection of the published package shows these files:

- `dist/EngineConfiguration`
- `dist/EnginePlayData`
- `dist/EngineWatchData`
- `dist/EnginePreviewData`
- `dist/EngineTutorialData`
- `dist/thumbnail.png`
- compiled JavaScript and type declarations for the chart converters

The upstream build script copies only `lib/res/thumbnail.png` into the package distribution after building the engine data. The package does **not** ship a ready-made Sonolus pack directory, nor separate custom skin, background, effect, or particle packs.

The upstream Mania play source maps notes and stage elements to standard Sonolus skin sprite names (cyan/green notes, lane, judgment line, borders), standard effect clip names, and standard particle effect names. This means those resource dependencies must be represented correctly in the Sonolus pack; the package's exported engine data alone is not a complete pack.

Upstream references:
- [Mania package build script](https://github.com/NonSpicyBurrito/sonolus-mania-engine/blob/main/lib/build.js)
- [Mania play skin mapping](https://github.com/NonSpicyBurrito/sonolus-mania-engine/blob/main/play/src/engine/playData/skin.ts)
- [Mania play effect mapping](https://github.com/NonSpicyBurrito/sonolus-mania-engine/blob/main/play/src/engine/playData/effect.ts)
- [Mania play particle mapping](https://github.com/NonSpicyBurrito/sonolus-mania-engine/blob/main/play/src/engine/playData/particle.ts)

## Official pack generation format

The official `@sonolus/pack` CLI reads a source directory and generates an output directory containing `db.json` and `repository/`. Its documented options are `-i, --input` (default `source`) and `-o, --output` (default `pack`).

The current CLI schema validates engine item metadata with version 13, localized title/subtitle/author, tags, and four required string references: `skin`, `background`, `effect`, and `particle`. The packer then checks that every one of those referenced item names exists in its corresponding resource collection. Therefore, an engine cannot simply omit those references or use a level's `useDefault` setting to bypass them.

Engine source resources supported by the current CLI are `thumbnail.png`, `playData.json`, `watchData.json`, `previewData.json`, `tutorialData.json`, and `configuration.json` (with optional `rom.bin`). The CLI schema also requires the associated skin, background, effect, and particle resource items to exist. We must provide valid resources or reuse compatible existing resources; placeholder JSON or guessed resource names would not establish a working engine.

Official format and CLI: [Sonolus Pack README](https://github.com/Sonolus/sonolus-pack).

## Verified resource names used by Mania data

The latest CI inspection successfully decompressed the GZIP engine assets and parsed them as JSON. The data confirms these resource names:

- Play and watch skin sprites: `#STAGE_COVER`, `#LANE`, `#STAGE_LEFT_BORDER`, `#STAGE_RIGHT_BORDER`, `#JUDGMENT_LINE`, `#NOTE_SLOT`, `#NOTE_HEAD_CYAN`, `#NOTE_HEAD_GREEN`, `#NOTE_TAIL_GREEN`, and `#NOTE_CONNECTION_GREEN`.
- Play and watch effect clips: `#STAGE`, `#PERFECT`, `#GREAT`, `#GOOD`, and `#HOLD`.
- Play and watch particle effects: `#LANE_LINEAR`, `#NOTE_CIRCULAR_TAP_CYAN`, `#NOTE_CIRCULAR_TAP_GREEN`, and `#NOTE_CIRCULAR_HOLD_GREEN`.
- Preview skin additionally uses `#GRID_NEUTRAL` and `#GRID_PURPLE`.
- Tutorial data uses a smaller subset of the skin and effect names.

These are the internal sprite/clip/effect names referenced by engine scripts, not the names of the four top-level Sonolus resource items. The top-level engine item still needs valid skin, background, effect, and particle item IDs. We must find compatible resource packs that actually provide the listed names before assembling the engine item.

The Mania package distribution does not include an `EngineRom` export. The current pack CLI documents `rom.bin` as optional, so the initial pack investigation should not treat a ROM file as a confirmed blocker. The engine still needs its required data resources and valid resource references.

## External resource source inspected

The Haneoka public Sonolus service documents endpoints for listing skins, backgrounds, effects, particles, and engines at `https://haneoka.org/sonolus`. Its public catalog includes presentation resources for its own rhythm-game content. This is useful as a reference for how real resource items and SRL downloads are exposed, but it is **not yet a compatible Mania resource source**: none of its returned resource data has been inspected or verified against Mania's required internal names. Do not copy its item IDs into the Mania engine until that compatibility is proven.

Reference: [Haneoka Sonolus API documentation](https://github.com/haneoka-gakuen/docs/blob/main/src/content/docs/sonolus/index.md).

## Next implementation procedure

1. Inspect real resource item data and SRL descriptors from a candidate public Sonolus catalog.
2. Verify whether its skin, background, effect, and particle resources satisfy the Mania engine's exact names and data requirements.
3. If no suitable complete set exists, create original compatible resources rather than referencing unrelated items.
4. Assemble the engine source using the package's actual exported data and valid resource dependencies.
5. Run `@sonolus/pack` and confirm it produces `pack/db.json` and `pack/repository/`.
6. Start the server and verify the engine appears in the Sonolus client.

## Current status

No pack has been generated yet. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
