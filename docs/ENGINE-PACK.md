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

The official `@sonolus/pack` CLI reads a source directory and generates an output directory containing:

- `db.json`
- `repository/` with processed resources

Its documented options are:

- `-i, --input <directory>` (defaults to `source`)
- `-o, --output <directory>` (defaults to `pack`)

The source format has an `info.json` at its root and folders such as `engines/{name}`, `skins/{name}`, `backgrounds/{name}`, `effects/{name}`, and `particles/{name}`.

An engine item requires references to a skin, background, effect, and particle. Its resources include `thumbnail.png`, `playData.json`, `tutorialData.json`, and `configuration.json`; watch and preview data are also supported by the current pack CLI. Resource references must point to real matching items.

Official format and CLI: [Sonolus Pack README](https://github.com/sonolus/sonolus-pack).

## Next implementation procedure

1. Inspect the contents and formats of the generated Mania data entry points in a clean Node 22 environment.
2. Confirm how Sonolus represents default skin, background, effect, and particle references in a valid engine item.
3. Assemble the engine source using the package's actual exported data and valid resource dependencies.
4. Run `@sonolus/pack` and confirm it produces `pack/db.json` and `pack/repository/`.
5. Start the server and verify the engine appears in the Sonolus client.

## Current status

No pack has been generated yet. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
