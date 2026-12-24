# Methane plumes implementation plan

> Execute with superpowers:executing-plans, in one session.

**Goal:** Ship `@sjvair/sdk/emissions` and the phone-verification fix as 5.6.0.

**Architecture:** A `lib/emissions/` folder like `lib/hpi/`: Zod schemas,
inferred types, one file per function, captured fixtures. The link fill loop
moves to `lib/link_params.ts`, shared with `pesticideLinkUrl`.

**Tech stack:** Deno 2, Zod, JSR.

**Spec:** `docs/superpowers/specs/2026-12-24-methane-plumes-design.md`

## Global constraints

- Never call `account/phone/` on any server, and never set `TEST_ACCOUNTS=1`.
- Only GETs against the local stack. Don't start, stop or restart it.
- Merging, releasing, publishing and tagging each need the user's yes.
- No AI attribution.

## Review focus

1. A source with no rate, or a plume with no stored image, parses.
2. An empty `sector` list sends no parameter.
3. `source_area` without both coordinates is a type error.
4. A group the SDK doesn't know still parses and fills a link.
5. `pesticideLinkUrl` behaves as before once it shares the loop.

## Task 1: Phone verification

Files: `lib/account/phone.ts`, `lib/account/request_options_test.ts`.

- [ ] Test, offline with the fetch stub: every account write sends
      `Content-Type: application/json` and a body that parses as JSON. It fails
      for `sendPhoneVerification` only.
- [ ] Send the header and `{}`. The test passes.
- [ ] Commit.

## Task 2: Emissions module

Files: `lib/emissions/` (`schemas/`, `types.ts`, `get_emissions_meta.ts`,
`get_recent_methane_sources.ts`, `methane_link_url.ts`, `mod.ts`, `fixtures/`,
tests), `lib/link_params.ts`, `lib/pesticides/pesticide_link_url.ts`, `mod.ts`,
`deno.json`, `lib/request_options_forwarding_test.ts`,
`lib/meta/fixtures/dataset_catalog.json`.

- [ ] Capture both responses from the local server as fixtures.
- [ ] Write tests for the review focus, the query's parameters, the unwrapped
      and wrapped bodies, the filled links and the signal. They fail without the
      module.
- [ ] Build the module. The new tests and the pesticide link tests pass.
- [ ] Run the live tests for emissions and the catalog.
- [ ] Commit.

## Task 3: Docs and release

- [ ] `api-urls.md`, `DEFERRED.md`, `CLAUDE.md`, `LICENSE`, the `dev` task.
- [ ] `CHANGELOG.md` and the version, in `chore: Release 5.6.0`.
- [ ] `deno fmt --check`, `deno lint`, `deno check mod.ts`,
      `deno publish --dry-run`, every test without the account test.
- [ ] Review the branch, then open the PR and stop.
