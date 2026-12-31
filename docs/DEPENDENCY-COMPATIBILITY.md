# Dependency compatibility checkpoint

## Verified package metadata

The Mania engine package currently declares:

- `sonolus-mania-engine@1.4.4`
- Peer/runtime dependency: `@sonolus/core ~7.15.4`
- Its package exports include `EngineConfiguration`, `EnginePlayData`, `EngineWatchData`, `EnginePreviewData`, and `EngineThumbnail`.
- Its build script generates the runtime resources from the engine's play/watch/preview/tutorial projects.

The current `main` branch metadata of `@sonolus/express` declares version `7.6.0` and peer dependencies:

- `@sonolus/core ~7.16.0`
- `express ^5.3.0`
- `multer ^2.5.0`
- `typebox ^1.4.3`

## Compatibility conclusion

The current Mania package and current Express package target different `@sonolus/core` minor versions. Do not upgrade the server scaffold to Express 7.6.0 without first finding a compatible Mania release or proving that the packages can safely share the required core version.

The repository currently pins Express 7.5.4 and Core 7.15.4, but the exact 7.5.4 source tag was not available at the expected Git tag URL. Therefore those pins are not yet verified as a working pair.

## Next verification steps

1. Resolve the exact published peer-dependency metadata for `@sonolus/express@7.5.4`.
2. Confirm that its peer dependencies accept the existing Mania engine's Core version.
3. Run a clean dependency install and inspect the resolved dependency tree.
4. Only then implement pack generation and test the server.

No runtime compatibility or successful server startup is claimed by this checkpoint.
