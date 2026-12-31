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

The scan's successful completion proves that the catalog endpoints and data descriptors were reachable; it does not prove that the candidate textures, metadata, audio files, or the final pack are valid. No resource is marked fully pack-compatible until its complete descriptor graph and files are checked.

### Community leads

Community posts report that Sonolus skins can be reused across engines, including Osu!Mania. The MUSYNX Theme 1 author says the skin works with Osu!Mania and provides Day/Night variants: [community post](https://www.reddit.com/r/sonolus/comments/1vdrg58/musynx_skin_theme_1_is_here/). The actual data inspection above found two missing exact sprite names, so the claim is not sufficient to treat it as a drop-in skin without a compatible fallback or safe adaptation.

A Touhou Danmaku Kagura skin is another lead: [community post](https://www.reddit.com/r/sonolus/comments/1yc3kc4/coming_from_gensokyo_to_sonolus/). It has not yet been validated against the Mania sprite list.

Cross-engine resource selection is supported by Sonolus level configuration, which allows a level to select skins, backgrounds, SFX, and particles from other servers and collections: [Sonolus level configuration](https://wiki.sonolus.com/getting-started/explore/level-configuration).

## Skin adapter prototype

The Mania engine's upstream `play/src/engine/playData/archetypes/Stage.ts` draws `#NOTE_SLOT` once per lane at the judgment-line position. The `coconut-next-sekai-1` and `coconut-next-sekai-2` skins already contain the other 11 required sprites, so a small data-only adaptation can add `#NOTE_SLOT` by reusing the existing `#NOTE_HEAD_CYAN` atlas rectangle and transform. This creates a visible cyan receptor marker without modifying the texture atlas.

The repository now contains `scripts/adapt-mania-skin.mjs`. It accepts a compressed or uncompressed skin data file, refuses to proceed unless `#NOTE_SLOT` is the only missing required sprite, adds the alias, and writes GZIP JSON. Its tests are in `scripts/adapt-mania-skin.test.mjs`; `npm test` is part of CI. This is a deliberately conservative fallback, not yet a finished visual design or proof of a working pack. The source skin's texture and full item metadata still need to be bundled and validated with the adapted data.

## Next implementation procedure

1. Run CI and confirm the adapter tests pass.
2. Inspect complete item metadata and every data/texture/audio descriptor for the strongest effect and particle candidates, including SHA-1 descriptor integrity.
3. Fetch `coconut-next-sekai-1` or `coconut-next-sekai-2`, apply the tested `#NOTE_SLOT` alias, and validate the resulting skin resource with the pack schema.
4. Validate a generic background item and its image/metadata against the pack schema.
5. Assemble the engine source using the package's actual exported data and valid resource dependencies.
6. Add and run `@sonolus/pack`; confirm it produces `pack/db.json` and `pack/repository/`.
7. Start the server and verify the engine appears in the Sonolus client.

## Current status

A tested-by-CI skin-adapter prototype has been added, but its latest CI run must still be confirmed and the adapted resource has not yet been assembled into a pack. No pack has been generated yet. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
