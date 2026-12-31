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

The Haneoka public Sonolus service documents endpoints for listing skins, backgrounds, effects, particles, and engines at `https://haneoka.org/sonolus`. Its public catalog includes presentation resources for its own rhythm-game content. The catalog inspector now downloads and decompresses sample resource data rather than relying on item titles alone.

CI inspection of Haneoka's first sample items established:

- **Effects:** `ourNotesEffect` and the other inspected Our Notes effect variants contain all five exact Mania effect clip names: `#STAGE`, `#PERFECT`, `#GREAT`, `#GOOD`, and `#HOLD`. This is a promising compatible effect candidate, subject to checking audio/resource metadata and pack integration.
- **Skins:** sampled `ourNotesSkin`, `ourNotesSkin002`, and `ourNotesSkin003` contain Bandori-style sprite names such as `notes_tap_side_*` and `notes_flick_*`, not the required Mania names such as `#LANE` and `#NOTE_HEAD_CYAN`. They are not drop-in Mania skins.
- **Particles:** all three inspected Haneoka particle sets contain game-specific names such as `Our Notes Native Normal W4 P0`, not Mania's required `#LANE_LINEAR` and `#NOTE_CIRCULAR_TAP_CYAN`. They are not drop-in Mania particle sets.
- **Backgrounds:** valid background data descriptors were found. Background data uses a different schema from the sprite/effect/particle name maps, so it is a plausible generic resource candidate but still needs pack validation.

The widened CI scan completed successfully and checked up to 15 catalog entries per category (the catalog returned only 3 particle entries on its first page). It confirmed the effect-name matches and the absence of exact Mania particle names in those inspected particle sets. This is a successful inspection run, not proof that the final pack works.

### Additional Mania-compatible skin leads

Community posts report that Sonolus skins can be reused across engines, including Osu!Mania. Two leads are worth validating as actual resource data rather than assuming compatibility from the post:

- A Touhou Danmaku Kagura skin author explicitly says their skin works with Osu!Mania: [community post](https://www.reddit.com/r/sonolus/comments/1yc3kc4/coming_from_gensokyo_to_sonolus/).
- A MUSYNX Theme 1 skin author also says the recreated skin works with Osu!Mania and provides Day/Night variants hosted in a Next SEKAI collection. One item page is [MUSYNX Theme 1 DAY](https://coconut.sonolus.com/next-sekai/skins/coconut-next-sekai-422).

These are leads only. The resource descriptors and texture files have not yet been fetched and checked for every required Mania sprite, so neither is marked as a verified drop-in skin. Cross-engine usability is supported by the Sonolus level-configuration documentation, which says a level can select skins, backgrounds, SFX, and particles from other servers and collections: [Sonolus level configuration](https://wiki.sonolus.com/getting-started/explore/level-configuration).

This means the Haneoka catalog is **partially useful, not a complete compatible resource set**. The effect resource is the strongest verified candidate; a Mania-compatible skin and particle resource still need to be found or authored. Do not copy unrelated item IDs into the Mania engine just because the files download successfully.

Reference: [Haneoka Sonolus API documentation](https://github.com/haneoka-gakuen/docs/blob/main/src/content/docs/sonolus/index.md).

## Next implementation procedure

1. Fetch the resource descriptors and textures for the MUSYNX and Touhou skin leads; compare their sprite names against every required Mania name, including preview-only sprites.
2. Continue searching for a compatible Mania particle set; if none exists, create an original particle resource with the correct effect names and valid texture/data.
3. Validate the candidate effect and background item metadata and resource files against the pack schema.
4. Assemble the engine source using the package's actual exported data and valid resource dependencies.
5. Run `@sonolus/pack` and confirm it produces `pack/db.json` and `pack/repository/`.
6. Start the server and verify the engine appears in the Sonolus client.

## Current status

No pack has been generated yet. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
