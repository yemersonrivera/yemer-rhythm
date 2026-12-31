# Implementation status

## Initial server scaffold

The repository now contains the first Node.js server scaffold:

- Node.js 22 or newer.
- Express 4.
- `@sonolus/express@7.5.4`.
- `@sonolus/core@7.15.4`.
- `sonolus-mania-engine@1.4.4`.
- A health endpoint at `/health`.
- Sonolus routes mounted through `Sonolus.router`.

## What is not finished

This is a scaffold, not a working public Sonolus server yet.

- The `pack/` directory has not been generated.
- The Mania engine's complete database engine item and resources have not yet been assembled into the pack.
- No clean dependency installation or runtime test has been performed.
- No hosting provider or public URL has been configured.
- No test chart has been loaded in the Sonolus client.

## Required environment

Before starting the server, set:

- `PUBLIC_ADDRESS`: the public base URL of the deployed server, without a trailing slash.
- `PORT`: optional; defaults to `3000`.

The app expects a valid Sonolus pack at `./pack`. The next implementation task is to generate and validate that pack from the Mania engine assets.
