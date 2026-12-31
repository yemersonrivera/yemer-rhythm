# Engine evaluation

## Current candidate

`NonSpicyBurrito/sonolus-mania-engine` is the first engine candidate for YEMER RHYTHM. Its README describes a Beatmania-inspired Sonolus engine and documents conversion helpers for osu!mania charts.

## What is promising

- `osuToMC(osu)` converts osu! data to a Mania Chart.
- `mcToLevelData(mc, offset?)` converts a Mania Chart to Sonolus Level Data.
- The package exposes `databaseEngineItem` for use with `sonolus-express`.

## Still to verify

- Confirm that the current Sonolus app can load a server using this engine.
- Verify 2K, 3K, and 4K charts end-to-end.
- Determine how to enforce a maximum of four lanes in chart validation and server listings.
- Decide how to host the server backend in an Android-friendly workflow.

This is a candidate, not yet a confirmed working integration.