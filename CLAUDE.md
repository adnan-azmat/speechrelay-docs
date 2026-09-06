# CLAUDE.md — working agreement for agents in this repo

## Agent entry points (Phase 1 foundation)

`AGENTS.md` is the stable entry point for agents in this repo: role,
toolchain, checks, and the working model (orchestrator vs lanes, routing,
session start/end). Read it first; this file keeps the repo-specific working
agreement and references rather than duplicates it.

Strict facts are declared in `.speechrelay/manifest.json` and verified by the
read-only doctor `scripts/session-doctor.mjs` — anything it cannot verify is
reported as unknown or stale, never success. `scripts/check-text-hygiene.mjs`
gates changed files for a missing final newline and never reformats anything.
Check evidence per SHA lives in `.speechrelay/state/evidence/`; session
handoff lives in `.speechrelay/state/`. Both are gitignored from within
`.speechrelay/state/` itself.

## What this is

`speechrelay-docs` is the **documentation site** for SpeechRelay, the
streaming speech-to-text API. This commit is the scaffold (issue #35 /
SR-044): a Next.js App Router app with seven pages — overview and key
issuance, quickstart, authentication, streaming, same-instance resume,
whole-file batch, and ordering/bounds/errors — plus a shared layout with a
nav. Design, deployment, search, and versioning
are **explicitly out of scope and not built.** Do not add them
opportunistically.

The protocol content on this site is transcribed from one source of truth:
`dicon_serve/docs/API.md` (API protocol v1) in the private `dicon_serve`
repo. **Do not invent protocol.** If API.md does not say it, it does not go
on this site. Where a detail is missing there, omit it rather than guessing,
and say so in the change description. The product repos are read-only
references for this repo: nothing is written back to them.

## Repo layout

| path                       | what lives there                                                       |
| -------------------------- | ---------------------------------------------------------------------- |
| `src/app/`                 | Next.js 16 App Router — layout with nav, seven route pages             |
| `src/components/`          | The shared article renderer (presentation, no prose)                   |
| `src/lib/content/`         | **All site prose**, one module per page — the only place copy may live |
| `src/lib/nav.ts`           | The nav items, shared by the layout and the tests                      |
| `tests/`                   | Vitest: content rule, nav/page rendering, protocol facts               |
| `.github/workflows/ci.yml` | CI on every push                                                       |
| `.claude/agents/`          | `reviewer`, `security-reviewer` subagent definitions                   |

Page modules in `src/app/` may only export well-known members (default,
metadata), so all prose lives in `src/lib/content/` — that is deliberate, so
the rules below can be reviewed and tested against one place.

## The content rule — the hardest invariant in this repo

**This project never publishes an unmeasured number.** Do NOT write any
performance, accuracy, latency, capacity, throughput, speed, price or
comparison claim anywhere on the site or in its copy — no "10x faster", no
"99% accurate", no "real-time", no competitor comparison, no logos, no
testimonials, no uptime or SLA figure. Protocol facts that are genuinely part
of the API — field names, message types, and the limits, codes and formats
that API.md itself states ("1.0", 16 kHz, 401, 1001, speaker counts 1 to 4) —
are fine and expected. That is why this repo does **not** carry the
speechrelay-www blanket no-digits test: protocol numbers are legitimate here.
The claim-word assertion is the one that carries over, and it is binding.
`tests/content-policy.test.tsx` fails the build if rendered copy matches a
forbidden pattern — do not weaken that test to make copy pass; fix the copy.

**No analytics, no trackers, no third-party scripts, no external network calls
of any kind.** No `<script src>`, no CDN stylesheets, no fetched fonts, no
remote images, no `next/font/google`, no `next/script` with an external
source. A page load must not touch anything but the origin that served it.

## Tests

```bash
pnpm test
```

Fast, deterministic, node-environment only: the pages are rendered with
`react-dom/server` and the markup is asserted. No network, no browser, no
skipped tests.

CI runs on every push: install with a frozen lockfile, format:check, lint,
typecheck, test, build. `pnpm test` is the one check that is cheap enough to
run on every change; keep it that way.

**Playwright is deliberately not in this repo.** The pages are static server
components; rendering them with `react-dom/server` covers what a browser
would show. This is a decision, not an oversight — don't "fix" it by adding
it early.

## Hard invariants — do not violate these

1. **The content rule above.** No unmeasured number, no claim word, no
   comparison, no testimonial, ever, in page copy, metadata, or any asset.
2. **No invented protocol.** Every route, message type, field, event, limit
   and code on this site must be traceable to `dicon_serve/docs/API.md`.
3. **No third-party anything.** No analytics, trackers, external scripts,
   fonts, images, or network calls of any kind.
4. **Every dependency pinned to an exact version, `pnpm-lock.yaml` committed.**
   No `^`/`~` ranges, and no new dependency without a reason that survives
   review — no MDX toolchain, no docs framework, no highlighting library.
5. **This is a static documentation site.** No database, no auth, no
   environment variables, no server-side state. If a change needs any of
   those, the change is wrong for this repo.

### Stack

TypeScript strict · pnpm 10.15.0 via corepack · Next.js 16 App Router · React
19.1.1 · Vitest · ESLint + Prettier · Node pinned by `.nvmrc` (24.3.0).

## How to work here

- **Transcribe, don't imagine.** Before adding a protocol fact, point at the
  line in API.md it came from. **Never invent completed work in a doc. If
  something is not in API.md, say it is not documented.**
- Smallest complete change that satisfies the stated acceptance criteria. No
  drive-by refactors.
- **Commit at meaningful boundaries.** A finished ticket, a reviewed lane, a
  defect fixed with its regression test — anything coherent enough to describe in
  one line and worth finding again in the history. Run the verification first and
  quote its real numbers in the message. Never commit broken or half-finished
  work, and never batch unrelated changes into one commit.
- **Delegated lanes never commit.** A lane hands back a working tree; the
  orchestrator reviews it, re-runs the verification itself, and commits. Only one
  agent commits at a time.
- **Never `git add -A`** — a live Cloudflare token sits in an untracked `.env`.
  Stage explicit paths, always.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Writing: plain English, and comments that earn their place

- **Write plain, standard English.** In instructions, comments, commit messages,
  issue updates and customer-facing copy. No ornamental or cryptic phrasing, no
  padding. A reader who was not in the conversation should understand it.
- **Delete comments that restate what the code plainly does.** Keep and require
  comments that explain **why** a non-obvious choice was made — a constraint, a
  measurement, a bug that a naive change would reintroduce. Those are the most
  valuable text in this project and several actively prevent regressions.
- Prefer reuse and small modules over repetition. Do not add a second way to do
  something that already has one.
