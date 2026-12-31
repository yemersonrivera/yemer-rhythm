# Compatibility verification

Status: investigation in progress. No server has been installed, built, or deployed yet.

## Confirmed package metadata

- `sonolus-mania-engine` is version `1.4.4`.
- Its published package metadata declares `@sonolus/core: ~7.15.4`.
- The current `@sonolus/express` release inspected from its repository is `7.6.0`, and its peer dependency is `@sonolus/core: ~7.16.0`.
- npm lists `@sonolus/express` version `7.5.4` as a published release.
- The available npm listing did not expose the peer dependency metadata for `7.5.4`; therefore it is not yet confirmed as compatible with Mania.

## Version decision

Do not lock `@sonolus/express@7.5.4` as compatible yet. The required metadata check is:

1. Read the exact `peerDependencies` for `@sonolus/express@7.5.4`.
2. Confirm it accepts `@sonolus/core@7.15.4`.
3. Install the exact versions together in a clean Node project.
4. Run a TypeScript/build check and verify the generated server can expose the Mania engine assets.
5. Only then record the pair as validated.

If 7.5.4 does not accept core 7.15.4, inspect other published Express versions or consider updating/forking the Mania engine against core 7.16.0. Do not use peer-dependency override flags as proof of compatibility.

## Important distinction

A matching npm peer-dependency range only confirms declared package compatibility. It does not prove that the Mania engine's full Sonolus engine item is registered correctly or that a client can load and play a chart. Those require a separate build and Sonolus connection test.

## References

- Mania engine package: https://github.com/NonSpicyBurrito/sonolus-mania-engine
- Sonolus Express package: https://github.com/Sonolus/sonolus-express
- npm release listing: https://www.npmjs.com/package/@sonolus/express
