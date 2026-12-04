# Contributing

## Setup

```bash
pnpm install
pnpm exec vp run hooks:install
```

## Run Locally

```bash
pnpm exec vp run smoke
```

## Validation

```bash
pnpm exec vp run verify
```

## Live Checks

Live checks need a developer-enabled Roku on the same network. Screenshots and
installs also need `ROKIT_PASSWORD`.

```bash
ROKIT_TARGET=<roku-ip> pnpm exec vp run live:smoke
ROKIT_TARGET=<roku-ip> node dist/rokit.mjs press Info Back
```

Keep device IPs, passwords, and account data in your shell or a gitignored env
file. The CLI reads `.rokit/.env`; `live:smoke` and `live:probe` also read
`.env` and `.env.local`. Start from `.env.example`.

## Pull Requests

Add or update tests when command behavior, parsing, output, or public exports change.
