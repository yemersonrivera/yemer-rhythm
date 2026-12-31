# Implementation status

## Initial server scaffold

The repository contains an initial Node.js server scaffold with:

- Node.js 22 or newer.
- Express-based routing through `@sonolus/express`.
- `sonolus-mania-engine@1.4.4` selected as the candidate 2K/3K/4K engine.
- A health endpoint at `/health`.
- Sonolus routes mounted through `Sonolus.router`.

## Dependency compatibility: not yet verified

The package pins in `package.json` are provisional. The Mania engine 1.4.4 metadata requires `@sonolus/core ~7.15.4`, while the current `@sonolus/express` main-branch package metadata targets Core 7.16 and newer Express peer dependencies.

See [DEPENDENCY-COMPATIBILITY.md](./DEPENDENCY-COMPATIBILITY.md). Do not treat the current scaffold as installable or deployable until a compatible published version pair is confirmed.

## What is not finished

- The `pack/` directory has not been generated.
- The Mania engine's complete database engine item and resources have not yet been assembled into the pack.
- No clean dependency installation or runtime test has been performed.
- No hosting provider or public URL has been configured.
- No test chart has been loaded in the Sonolus client.

## Required environment

Before starting the server, the current scaffold expects:

- `PUBLIC_ADDRESS`: the public base URL of the server, without a trailing slash.
- `PORT`: optional; defaults to `3000`.

The next implementation task is to verify a compatible dependency set, then generate and validate the Mania pack.
