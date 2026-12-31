# Implementation status

## Server scaffold

The repository contains an initial Node.js server scaffold with:

- Node.js 22 or newer.
- Express-based routing through `@sonolus/express`.
- `sonolus-mania-engine@1.4.4` selected as the candidate 2K/3K/4K engine.
- A health endpoint at `/health`.
- Sonolus routes mounted through `Sonolus.router`.

## Dependency compatibility: verified at install/import level

GitHub Actions successfully installed the pinned dependency set, checked it with `npm ls --depth=0`, and imported the required Sonolus and Mania exports.

This confirms package installation and those module exports. It does not yet verify server startup, pack loading, chart rendering, or gameplay.

See [DEPENDENCY-COMPATIBILITY.md](./DEPENDENCY-COMPATIBILITY.md).

## Pack and runtime status

- The `pack/` directory has not been generated.
- The Mania engine's complete database engine item and required resources have not yet been assembled into the pack.
- The installed Mania package files and resource layout are being inspected through CI.
- The server has not yet passed a runtime startup test.
- No hosting provider or public URL has been configured.
- No test chart has been loaded in the Sonolus client.

## Required environment

Before starting the server, the current scaffold expects:

- `PUBLIC_ADDRESS`: the public base URL of the server, without a trailing slash.
- `PORT`: optional; defaults to `3000`.

## Next implementation step

Inspect the installed Mania package's actual files and resource entrypoints, then assemble and validate a real Sonolus pack before attempting deployment.
