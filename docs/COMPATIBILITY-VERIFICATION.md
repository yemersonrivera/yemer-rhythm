# Compatibility verification

Status: declared dependency ranges verified from the historical 7.5.4 source. No clean install, build, or Sonolus client test has been run yet.

## Confirmed package metadata

- `sonolus-mania-engine` is version `1.4.4`.
- Its published package metadata declares `@sonolus/core: ~7.15.4`.
- The current `@sonolus/express` release inspected from its repository is `7.6.0`, and its peer dependency is `@sonolus/core: ~7.16.0`.
- The `@sonolus/express` 7.5.4 release commit (`9b86362ae82372de43b8f2add17a555afad0703e`) declares peer dependency `@sonolus/core: ~7.15.4`.
- Its other peer ranges are `express: ^4.22.2`, `multer: ^2.2.0`, and `typebox: ^1.3.19`.

## Version decision

Declared peer-dependency compatibility is confirmed for `@sonolus/express@7.5.4` + `@sonolus/core@7.15.4`. This is a valid version candidate on paper. Remaining validation:

1. Install the exact versions together in a clean Node project.
2. Run a TypeScript/build check and verify the generated server can expose the Mania engine assets.
3. Connect Sonolus and confirm the engine loads and can play a test chart.

The chosen candidate avoids the known peer-range conflict. Do not use peer-dependency override flags as proof of compatibility.

## Important distinction

A matching npm peer-dependency range only confirms declared package compatibility. It does not prove that the Mania engine's full Sonolus engine item is registered correctly or that a client can load and play a chart. Those require a separate build and Sonolus connection test.

## References

- Mania engine package: https://github.com/NonSpicyBurrito/sonolus-mania-engine
- Sonolus Express package: https://github.com/Sonolus/sonolus-express
- npm release listing: https://www.npmjs.com/package/@sonolus/express
