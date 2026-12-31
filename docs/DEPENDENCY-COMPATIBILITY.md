# Dependency compatibility checkpoint

## Verified in GitHub Actions

The repository's pinned dependency set now installs successfully under Node.js 22.

The workflow completed all of these checks:

- `npm install --no-audit --no-fund`
- `npm ls --depth=0`
- Import smoke test for `Sonolus` from `@sonolus/express`
- Import smoke tests for `databaseEngineItem`, `osuToMC`, and `mcToLevelData` from `sonolus-mania-engine`

Pinned packages checked:

- `@sonolus/core@7.15.4`
- `@sonolus/express@7.5.4`
- `express@4.22.2`
- `multer@2.2.0`
- `sonolus-mania-engine@1.4.4`
- `typebox@1.3.19`

See the [successful GitHub Actions run](https://github.com/yemersonrivera/yemer-rhythm/actions/runs/52914187078).

## What this proves (and what it does not)

The package versions can be installed together, npm reports a valid top-level dependency tree, and the expected JavaScript exports can be imported.

This does **not** yet prove that the server starts, that the Mania resources are assembled correctly, or that a chart can be played in Sonolus. Those checks require a complete generated pack and a runtime test.

The current `@sonolus/express@7.5.4` and Mania `1.4.4` pair is therefore install- and import-verified, but not yet end-to-end verified.

## Next verification steps

1. Inspect the installed Mania package's actual resource entry points and generated asset layout.
2. Build the engine's required resource folders and complete `item.json` references.
3. Generate `pack/db.json` and `pack/repository/` with `@sonolus/pack`.
4. Start the Express server and test its health and Sonolus endpoints.
5. Load a test chart in the Sonolus client.
