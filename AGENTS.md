# AGENTS.md — speechrelay-docs

The working agreement for every agent (Claude Code, Codex CLI, opencode) in this
repository. `CLAUDE.md` only points here; do not put rules there.

## Role

Documentation site for SpeechRelay: protocol prose transcribed from the single source of truth `dicon_serve/docs/API.md`. Never invent protocol; never publish an unmeasured number.

## What this is

`speechrelay-docs` is the **documentation site** for SpeechRelay, the streaming
speech-to-text API: a Next.js App Router app with one page per topic
(overview and key issuance, quickstart, authentication, streaming,
same-instance resume, whole-file batch, errors, limits, pricing, retention) and a
shared layout with navigation. It is public at `docs.speechrelay.online`
(`src/design/sites.ts` marks it live), so treat any change to its copy as
published. Search and versioning are **not built.** Do not add them
opportunistically.

The protocol content on this site is transcribed from one source of truth:
`dicon_serve/docs/API.md` (API protocol v1) in the private `dicon_serve`
repository (GitHub `adnan-azmat/speechrelay`). **Do not invent protocol.** If
API.md does not say it, it does not go on this site. Where a detail is missing
there, omit it rather than guessing, and say so in the change description. The
product repositories are read-only references for this repository: nothing is
written back to them.

## Tracking — one queue only

All work status lives in the central issue queue,
<https://github.com/adnan-azmat/speechrelay/issues>, which belongs to the core
repository. This repository's issues carry the `repo:speechrelay-docs` label:
`gh issue list -R adnan-azmat/speechrelay --label repo:speechrelay-docs`.

This sibling repository has **no issue tracker of its own**. Do not create
issues, issue forms, backlogs or trackers here; file and amend everything
centrally.

## Toolchain

- Node `24.3.0` (pinned by `.nvmrc`), package manager `pnpm@10.15.0`
  (pinned by `packageManager` in `package.json`), exact versions declared in
  `.speechrelay/manifest.json`.
- Next.js 16 App Router, React 19.1.1, TypeScript 5.9 (strict), Vitest 4.1,
  ESLint 9, Prettier 3.6.
- The fast tier is deterministic and offline: no network, no real servers, no
  skips. A missing prerequisite is a failure, not a skip.

## Checks

| command             | proves                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm format:check` | Prettier formatting, Markdown included (gate only, never rewrite)                                  |
| `pnpm lint`         | ESLint over `src`, `tests`, config                                                                 |
| `pnpm typecheck`    | `tsc --noEmit`                                                                                     |
| `pnpm test`         | Vitest fast tier                                                                                   |
| `pnpm build`        | production build                                                                                   |
| `pnpm doctor`       | read-only readiness report (`scripts/session-doctor.mjs`)                                          |
| `pnpm text-hygiene` | changed-file gate for a missing final newline; never rewrites                                      |
| `pnpm check-bundle` | first-load JavaScript per prerendered route against the committed budget; needs `pnpm build` first |

CI runs install with a frozen lockfile, then format:check, lint, typecheck,
test and build, plus text hygiene on changed files, on every push to `main`
and every pull request. The Dependency audit runs weekly and when
`package.json` or the lockfile changes.

- The doctor reports anything it cannot verify as **unknown or stale, never
  success**. Run it at session start.
- `node scripts/check-text-hygiene.mjs` excludes vendored, generated and binary
  paths (`--print-excludes` lists them).
- `.speechrelay/manifest.json` is the strict manifest (role, default branch
  `main`, exact toolchain, check commands, central queue URL, env-var names
  only). The doctor validates it against the repository; drift fails the doctor.
- Check evidence is recorded per SHA in `.speechrelay/state/evidence/<sha>.json`
  (schema 1: `sha`, `checks`), gitignored from inside `.speechrelay/state/`. The
  doctor reports only evidence that matches the checked-out SHA; anything else
  is stale. The opt-in producer is `node scripts/session-doctor.mjs
--write-evidence`; it refuses a dirty tree and writes per-checkout local
  evidence only. The core repository uses a different layout on purpose; the
  mapping is in `docs/DELEGATION.md` in the workspace repository.

Tests render the pages with `react-dom/server` and assert on the markup: the
content rule, that every nav item has a page that renders, and that the
published protocol facts match what the content modules carry.

**Playwright is deliberately not in this repository.** The pages are static
server components; rendering them with `react-dom/server` covers what a browser
would show. This is a decision, not an oversight — don't "fix" it by adding it
early.

## The content rule — the hardest invariant in this repository

**This project never publishes an unmeasured number.** Do NOT write any
performance, accuracy, latency, capacity, throughput, speed, price or comparison
claim anywhere on the site or in its copy — no "10x faster", no "99% accurate",
no "real-time", no competitor comparison, no logos, no testimonials, no uptime
or SLA figure. Protocol facts that are genuinely part of the API — field names,
message types, and the limits, codes and formats that API.md itself states
("1.0", 16 kHz, 401, 1001, speaker counts 1 to 4) — are fine and expected. That
is why this repository does **not** carry the speechrelay-www blanket no-digits
test: protocol numbers are legitimate here. The claim-word assertion is the one
that carries over, and it is binding. `tests/content-policy.test.tsx` fails the
build if rendered copy matches a forbidden pattern — do not weaken that test to
make copy pass; fix the copy.

**No trackers, no third-party scripts, no external network calls of any kind,
and no analytics but one.** No `<script src>`, no CDN stylesheets, no fetched
fonts, no remote images, no `next/font/google`, no `next/script`. The one
exception is cookieless page-view counting from Vercel Web Analytics (owner,
2026-10-04, #313): the vendored `src/design/site-analytics.tsx` loads
`/_vercel/insights/script.js` from this origin, sends page views only, and
drops query strings and fragments before anything is recorded. No custom
events, no analytics package, and nothing else may add a script;
`tests/content-policy.test.tsx` fails if any other module does.
A page load must not touch anything but the origin that served it. Links to our
own sibling sites are allowed; the content-policy test asserts the origin of
every absolute URL.

## Hard invariants — do not violate these

1. **The content rule above.** No unmeasured number, no claim word, no
   comparison, no testimonial, ever, in page copy, metadata, or any asset.
2. **No invented protocol.** Every route, message type, field, event, limit and
   code on this site must be traceable to `dicon_serve/docs/API.md`.
3. **No third-party anything.** No trackers, external scripts, fonts, images,
   or network calls of any kind, and no analytics beyond the same-origin page
   views above.
4. **Every dependency pinned to an exact version, `pnpm-lock.yaml` committed.**
   No `^`/`~` ranges, and no new dependency without a reason that survives
   review — no MDX toolchain, no docs framework, no highlighting library. Never
   change a lockfile to add the doctor or hygiene scripts; they are
   dependency-free Node builtins.
5. **This is a static documentation site.** No database, no auth, no
   environment variables, no server-side state. If a change needs any of those,
   the change is wrong for this repository.
6. **Shared front-end files are vendored from `speechrelay-www`; never edit
   them here.** `src/design/`, `scripts/session-doctor.mjs`,
   `scripts/check-text-hygiene.mjs`, `scripts/vendor-pin.mjs` and
   `scripts/csp-hashes.mjs` (the build adapter that enforces the strict script
   CSP from `csp-policy.mjs`, #228) are copies pinned to a supplier commit in `src/design/manifest.json` and
   `scripts/vendored.json`. Change them in `speechrelay-www`, commit there, then
   update the copies here. The offline test only proves the copies match their
   own pins; comparing with the supplier needs its checkout:

   ```bash
   node scripts/vendor-pin.mjs check --supplier ../speechrelay-www
   node scripts/vendor-pin.mjs update --supplier ../speechrelay-www
   ```

7. **Read `src/design/DESIGN_PRINCIPLES.md` before any front-end work here.**
   It is the standard every UI or UX change is reviewed against — the hard
   invariants, typography, colour, spacing, motion, interface writing and the
   accessibility floor — and it is required, not background reading. Like the
   rest of `src/design/`, it is changed in `speechrelay-www` and re-pinned here.

## Repo layout

| path                       | what lives there                                                        |
| -------------------------- | ----------------------------------------------------------------------- |
| `src/app/`                 | Next.js 16 App Router — layout with nav, one route per page             |
| `src/components/`          | The shared article renderer and the navigation (presentation, no prose) |
| `src/lib/content/`         | **All site prose**, one module per page — the only place copy may live  |
| `src/lib/nav.ts`           | The nav items, shared by the layout and the tests                       |
| `src/design/`              | the shared design system and site header/footer                         |
| `tests/`                   | Vitest: content rule, nav/page rendering, protocol facts                |
| `.github/workflows/ci.yml` | CI on `main` and PRs                                                    |

Page modules in `src/app/` may only export well-known members (default,
metadata), so all prose lives in `src/lib/content/` — that is deliberate, so the
rules above can be reviewed and tested against one place.

## How to work here

- **Transcribe, don't imagine.** Before adding a protocol fact, point at the
  line in API.md it came from. **Never invent completed work in a doc. If
  something is not in API.md, say it is not documented.** Never invent a
  measurement, a cost, or an issue number.
- Smallest complete change that satisfies the stated acceptance criteria. No
  drive-by refactors.
- **Commit at meaningful boundaries.** A finished ticket, a reviewed lane, a
  defect fixed with its regression test — anything coherent enough to describe
  in one line and worth finding again in the history. Run the verification first
  and quote its real numbers in the message. Never commit broken or
  half-finished work, and never batch unrelated changes into one commit.
- **Never `git add -A`** — a live Cloudflare token sits in an untracked `.env`.
  Stage explicit paths, always.
- No cloud mutations, nothing that costs money.

**Session start and end.** Sessions run from the workspace folder and follow
its session cycle: `../AGENTS.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/AGENTS.md>.
An agent given a single task in this repository without that cycle runs
`pnpm doctor` first, and at the end updates the issue and, when the issue needs
one, the check receipt.

## Delegating to other CLI models

The orchestrator investigates, decides, reviews, verifies and commits; delegated
lanes type in isolated worktrees and never commit. Routing, launch commands and
lane rules for all six repositories live in one file in the workspace repository:
`../docs/DELEGATION.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/DELEGATION.md>. If
you cannot read it, do not guess model names or flags, and do not launch lanes;
the rules in this file still apply.

## Claude Code

Claude Code also reads `.claude/agents/` (`reviewer`, `security-reviewer`; both
read-only) and `.claude/settings.json` (tool allow and deny lists).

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
- **Test what matters** (owner, 2026-09-15). Add tests for real behaviour and
  real failure modes, not for every line. Keep them neither verbose nor too
  narrow, and do not restate what another test or a framework guarantee already
  covers. Code and tests are concise, correct, clean and easy to read, with no
  bloat.

## Traps

**Docs allows protocol numbers but still forbids claim words.**
www's content policy forbids every digit; copy moved between the two sites can fail one of them. Displayed example code is copy too: "faster" in a caller instruction and "real time" in a comment both fail `tests/content-policy.test.tsx` (#307).

**The article grid's gap is the only space between blocks.**
`.article` is a grid, and grid items do not collapse margins, so the shared base's `p` and heading margins used to add to the gap (paragraphs 44px apart, #310). `.article > *` zeroes block margins; a rule that sets a margin on purpose (the section rule's 48px, the pager) must out-rank it. Measure positions on a production build at 320/375/768/1440 after any spacing change; `docs/planning/2026-10-05/docs-307-310/capture.cjs` in the workspace does it.

**A displayed script's first mention of a message type is on the page.**
`tests/pages.test.tsx` checks the Quickstart names `session.create`, `session.accepted`, `stream.start` and `stream.end` in that order by first occurrence, which includes the code blocks; a helper that names a later message early (a timeout label) fails it (#308).

**Separate the wire protocol from what a reader can use now.**
The playground runs only `mt_asr`, up to eight speakers per session and four at a time, and the API is not open; `tests/availability.test.ts` pins this. Do not drop it in a copy edit.

**A page written before a `dicon_serve/docs/API.md` change still looks complete.**
#35: five pages predated `f27c03c` and `990f0d2` with every test green, and one was wrong only by omission. Audit by comparing each page's last commit with `git log -- docs/API.md`.

**The retention page's 24 hours / 7 days is deliberately stale.**
`src/lib/content/retention.ts` changes only in #99's final commit, with every other published duration.

**Pin protocol facts at the content layer.**
`tests/protocol-parity.test.ts` asserts against `DOC_PAGES`; prove a new assertion by reverting the old wording and watching it fail.

**The published error-code set is pinned by transcription because the contract is not vendored here.**
`tests/protocol-parity.test.ts` holds the eighteen `public_error_codes` from
`dicon_serve/contracts/v1/speechrelay-contracts.json` as a literal, with the
contract's `supplier_revision` in the comment. This repository does not vendor
the contract and its fast tier is offline, so a contract change does not fail
this suite until the literal is updated by hand.

**Pages export their full title from `pageTitle()`; the root layout has no `title.template`.**
A template would append the site name a second time, and `tests/titles.test.ts` reads each page's `metadata.title` as the rendered title (#128).

**A content test that reads raw block text sees inline-link markup.**
Prose may write `[label](href)`; the article renderer turns it into an anchor, so
a test matching `"playground is free"` against `page.blocks[].text` sees
`[playground](url) is free` (#153). Strip the markup to its label in the test
helper (`pageText` in `tests/retention.test.ts`) rather than rewording the copy
or weakening the assertion. `rich()` accepts only relative paths and https, and
rejects `//` and `/\` because a browser reads both as protocol-relative; the
content-policy test still owns the origin rule for absolute URLs.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
