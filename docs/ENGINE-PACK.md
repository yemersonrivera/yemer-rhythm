# Mania engine pack plan

## Verified engine package interface

The Mania package documents these exports:

- `databaseEngineItem` (partial engine database item)
- `EngineConfiguration`
- `EnginePlayData`
- `EngineWatchData`
- `EnginePreviewData`
- `EngineTutorialData`
- `EngineThumbnail`
- `osuToMC(osu)`
- `mcToLevelData(mc, offset?)`

The `@sonolus/pack` tool creates a `db.json` and a `repository/` from a pack source directory. The resulting directory is what `Sonolus.load('./pack')` reads.

## Required engine pack files

The Sonolus Pack format describes an engine folder with:

- `item.json`
- `thumbnail.png`
- `playData.json`
- `tutorialData.json`
- `rom.bin` (optional)
- `configuration.json`

The Mania package exposes the engine assets as package entry points, but their built output layout needs to be inspected after npm installation. Do not assume each entry point is a single JSON file; some may resolve to directories or generated resource bundles.

## Next implementation procedure

1. Install the pinned dependencies in a clean Node 22 environment.
2. Inspect each resolved Mania asset entry point and determine its exact file layout.
3. Create the engine folder by copying the corresponding generated assets without changing their contents.
4. Complete `item.json` using the Mania engine's partial database item and the pack schema's required resource references.
5. Run `@sonolus/pack` and confirm it produces `pack/db.json` and `pack/repository/`.
6. Start the server and verify the engine appears in the Sonolus client.

## Current status

No pack has been generated yet. The server scaffold currently calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This is an explicit blocker, not a completed feature.
