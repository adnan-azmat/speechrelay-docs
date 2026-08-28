# speechrelay-docs

The documentation site for SpeechRelay, the streaming speech-to-text API.
Next.js App Router, five pages: overview (what SpeechRelay is and how to get
a key), quickstart, authentication, streaming, and ordering/bounds/errors.

Protocol content is transcribed from one source of truth,
`dicon_serve/docs/API.md` (API protocol v1). Nothing on this site is invented
protocol: where API.md is silent, the site is silent. This site publishes no
unmeasured numbers — no performance, accuracy, latency, capacity, throughput,
speed, price or comparison claims — and it runs no analytics or trackers,
loads no third-party scripts, and makes no external network calls. See
`CLAUDE.md` for the full content rule.

## Prerequisites

- Node, pinned by `.nvmrc` (`24.3.0`) — `nvm use`, or any Node version manager
  that reads `.nvmrc`.
- `corepack enable`, then `corepack prepare pnpm@10.15.0 --activate` — pnpm
  itself is not installed separately; corepack pins the exact version.

## Install

```bash
corepack enable
pnpm install --frozen-lockfile
```

## Dev server

```bash
pnpm dev
```

## Tests

```bash
pnpm test
```

Tests render the pages with `react-dom/server` and assert on the markup: the
content rule (no claim words, no third-party embeds), that every nav item has
a page that renders, and that the published protocol facts (routes, message
types, event names, error behaviour) match what the content modules carry.

## Format, lint, typecheck, build

```bash
pnpm format        # rewrite with Prettier
pnpm format:check  # check only
pnpm lint
pnpm typecheck
pnpm build
```

CI runs install (frozen lockfile), format:check, lint, typecheck, test, and
build on every push.
