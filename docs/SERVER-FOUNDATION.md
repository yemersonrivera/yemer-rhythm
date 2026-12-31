# YEMER RHYTHM — server foundation

## Goal

Build a Sonolus-compatible HTTP server for the YEMER RHYTHM chart catalog. The server must expose the Sonolus routes, publish the Mania engine, and serve levels that can be played in the Sonolus mobile app.

## Confirmed technical direction

- Runtime: Node.js with Express.
- Sonolus routes: `@sonolus/express` (the current official toolkit).
- Candidate rhythm engine: `sonolus-mania-engine` 1.4.4.
- Chart conversion available in the engine package:
  - `osuToMC(osu)`
  - `mcToLevelData(mc, offset?)`

## Important integration check

The Mania engine package declares `@sonolus/core ~7.15.4`, while the current `@sonolus/express` 7.6.0 package declares a peer dependency on `@sonolus/core ~7.16.0`. These ranges do not overlap. The npm version history shows an earlier `@sonolus/express` 7.5.4 release, but its exact peer dependency range has not yet been verified. Treat `@sonolus/express` 7.5.4 + `@sonolus/core` 7.15.4 as a compatibility candidate only; confirm its peer metadata and run an install/build test before locking versions.

The engine's exported `databaseEngineItem` is explicitly documented as a *partial* database engine item. A complete Sonolus engine item also needs its play, watch, preview, tutorial, configuration, and related resource data. The server setup must package or register those assets; adding the partial object alone is not enough.

## First playable milestone

1. Verify whether `@sonolus/express` 7.5.4 accepts `@sonolus/core` 7.15.4; if not, find another compatible pair.
2. Register the complete Mania engine assets with the Sonolus server.
3. Add one test level and verify it opens in the Sonolus app.
4. Verify 2K, 3K, and 4K charts separately.
5. Add server-side chart validation that rejects charts above four lanes.
6. Add catalog search, difficulty labels, and upload/curation workflow.

## Hosting

The backend needs a Node.js hosting environment; a static GitHub Pages site by itself cannot run the Express server. Development and deployment can be done from an Android phone using a cloud development/hosting service, but the chosen provider and its limits still need to be tested.

## Current status

This file records the implementation plan and known compatibility risk. It is not a running server and does not claim that the engine has been tested in the Sonolus app.
