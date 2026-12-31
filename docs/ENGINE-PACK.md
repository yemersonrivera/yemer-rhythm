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

GitHub Actions has confirmed that the pinned dependencies install and that `Sonolus`, `databaseEngineItem`, `osuToMC`, and `mcToLevelData` can be imported. This is an import smoke test, not a complete engine runtime test.

## Official pack generation format

The official `@sonolus/pack` CLI reads a source directory and generates an output directory containing:

- `db.json`
- `repository/` with processed resources

Its documented options are:

- `-i, --input <directory>` (defaults to `source`)
- `-o, --output <directory>` (defaults to `pack`)

The source format has an `info.json` at its root and folders such as `engines/{name}`, `skins/{name}`, `backgrounds/{name}`, `effects/{name}`, and `particles/{name}`.

An engine item requires references to a skin, background, effect, and particle. Its resources include `thumbnail.png`, `playData.json`, `tutorialData.json`, and `configuration.json`; watch and preview data are also supported by the current pack CLI. Resource references must point to real matching items.

Official format and CLI: [Sonolus Pack README](https://github.com/Sonolus/sonolus-pack).

## Required engine pack files

The Mania package exposes engine assets through package entry points, but their built output layout still needs to be inspected in the Node environment. Do not assume each entry point is a single JSON file; some may resolve to directories or generated resource bundles.

## Next implementation procedure

1. Inspect the resolved Mania asset entry points in a clean Node 22 environment.
2. Determine the exact resource files and all default skin/background/effect/particle dependencies required by the Mania engine.
3. Copy the corresponding generated assets into the source tree without altering their contents.
4. Complete the engine and dependency `item.json` files with valid references.
5. Run `@sonolus/pack` and confirm it produces `pack/db.json` and `pack/repository/`.
6. Start the server and verify the engine appears in the Sonolus client.

## Current status

No pack has been generated yet. The server scaffold calls `sonolus.load('./pack')`, so it will not start successfully until a valid pack directory exists. This remains an explicit blocker, not a completed feature.
