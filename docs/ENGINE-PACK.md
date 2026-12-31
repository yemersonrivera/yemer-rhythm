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

## External resource sources inspected

The Haneoka public Sonolus service documents endpoints for listing skins, backgrounds, effects, particles, and engines at `https://haneoka.org/sonolus`. The Next SEKAI catalog is also reachable through its Sonolus API. The CI inspector now checks up to 30 entries per category and fetches/decompresses each candidate's data descriptor rather than relying on titles alone.

The successful CI run `53047388720` (31 December 2026) established:

- **Haneoka effects:** `ourNotesEffect` contains all five exact Mania effect clip names: `#STAGE`, `#PERFECT`, `#GREAT`, `#GOOD`, and `#HOLD`. This is a verified name-compatible effect candidate, but its full pack metadata and referenced audio resources still need validation.
- **Haneoka skins:** sampled `ourNotesSkin`, `ourNotesSkin002`, and `ourNotesSkin003` contain only 10 of the 12 checked Mania/preview sprite names. They include the lane, borders, judgment line, note heads/tail, and preview grids, but not `#STAGE_COVER` or `#NOTE_SLOT`. They are not yet verified drop-in skins.
- **Haneoka particles:** the inspected sets did not provide the required Mania particle names and are not compatible as-is.
- **Haneoka backgrounds:** valid background data descriptors were found. Background data uses a different schema from sprite/effect/particle name maps, so these are plausible generic candidates but still need pack validation.
- **Next SEKAI effects:** `coconut-next-sekai-2` and `coconut-next-sekai-1` each contain all five required Mania effect clip names. They are additional name-compatible effect candidates.
- **Next SEKAI particles:** `coconut-next-sekai-1` contains all four exact Mania particle effect names: `#LANE_LINEAR`, `#NOTE_CIRCULAR_TAP_CYAN`, `#NOTE_CIRCULAR_TAP_GREEN`, and `#NOTE_CIRCULAR_HOLD_GREEN`. This is the first verified name-compatible particle candidate.
- **Next SEKAI MUSYNX skins:** the Day (`coconut-next-sekai-422`), Night (`coconut-next-sekai-423`), and No Background (`coconut-next-sekai-426`) entries contain 10 of the 12 checked Mania/preview sprite names; they lack `#STAGE_COVER` and `#NOTE_SLOT`. The older Next SEKAI skins `coconut-next-sekai-1` and `coconut-next-sekai-2` contain 11 of 12: they have `#STAGE_COVER` and every required note/grid sprite except `#NOTE_SLOT`. These are the strongest current skin candidates, but still require a controlled adaptation and pack-level validation.

The latest scan completed successfully. The selected Next SEKAI effect and particle descriptors were downloaded and their SHA-1 hashes matched. The particle data contains all four exact Mania particle effect names, and the effect data contains all five required clip names. The scan also inspected 100 Next SEKAI skin listing entries and identified `coconut-next-sekai-1` as the best current skin candidate (11/12 checked names; only `#NOTE_SLOT` is absent). This still does not prove that the candidate textures, metadata, audio files, or the final pack are valid. No resource is marked fully pack-compatible until its complete descriptor graph and files are checked.

### Community leads

Community posts report that Sonolus skins can be reused across engines, including Osu!Mania. The MUSYNX Theme 1 author says the skin works with Osu!Mania and provides Day/Night variants: [community post](https://www.reddit.com/r/sonolus/comments/1vdrg58/musynx_skin_theme_1_is_here/). The actual data inspection above found two missing exact sprite names, so the claim is not sufficient to treat it as a drop-in skin without a compatible fallback or safe adaptation.

A Touhou Danmaku Kagura skin is another lead: [community post](https://www.reddit.com/r/sonolus/comments/1yc3kc4/coming_from_gensokyo_to_sonolus/). It has not yet been validated against the Mania sprite list.

Cross-engine resource selection is supported by Sonolus level configuration, which allows a level to select skins, backgrounds, SFX, and particles from other servers and collections: [Sonolus level configuration](https://wiki.sonolus.com/getting-started/explore/level-configuration).

## Skin adapter prototype

The Mania engine's upstream `play/src/engine/playData/archetypes/Stage.ts` draws `#NOTE_SLOT` once per lane at the judgment-line position. The `coconut-next-sekai-1` and `coconut-next-sekai-2` skins already contain the other 11 required sprites, so a small data-only adaptation can add `#NOTE_SLOT` by reusing the existing `#NOTE_HEAD_CYAN` atlas rectangle and transform. This creates a visible cyan receptor marker without modifying the texture atlas.

The repository now contains `scripts/adapt-mania-skin.mjs`. It accepts a compressed or uncompressed skin data file, refuses to proceed unless `#NOTE_SLOT` is the only missing required sprite, adds the alias, and writes GZIP JSON. Its tests are in `scripts/adapt-mania-skin.test.mjs`; `npm test` is part of CI. This is a deliberately conservative fallback, not yet a finished visual design or proof of a working pack. The source skin's texture and full item metadata still need to be bundled and validated with the adapted data.

## Pack CLI version and required engine files

The current official pack repository publishes `@sonolus/pack` 5.5.3. Its source folder requires an engine directory containing `item.json`, `thumbnail.png`, `playData.json`, `watchData.json`, `previewData.json`, `tutorialData.json`, and `configuration.json`; `rom.bin` is optional. The packer validates that the engine's `skin`, `background`, `effect`, and `particle` references resolve to items in the matching resource folders. The CLI writes `db.json` and `repository/` only after all source resources pass processing and reference checks.

The package's engine data files are GZIP-compressed JSON in the installed distribution. A build step must decompress them before writing the `.json` source files expected by the pack CLI. The package also exposes `databaseEngineItem`; CI now prints and inspects its actual metadata so the project can add only verified fields and references rather than guessing its shape.

Official packer source: [Sonolus/sonolus-pack](https://github.com/Sonolus/sonolus-pack).

## Next implementation procedure

1. Confirm the latest CI run and inspect the exported `databaseEngineItem` metadata.
2. Finish validating complete descriptors and metadata for the selected skin, background, effect, and particle resources.
3. Build a source directory from the Mania package's GZIP engine assets and validated resource items.
4. Run `@sonolus/pack@5.5.3` and confirm it produces `pack/db.json` and `pack/repository/`.
5. Start the server and verify the engine appears in the Sonolus client.

## Current status

A tested-by-CI skin-adapter prototype has been added, and CI run `53048081904` completed successfully. The catalog scan also completed, including successful SHA-1 checks for the selected effect and particle assets. The engine database metadata inspection is now added to CI. The adapted resource has not yet been assembled into a pack, and no pack has been generated. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
