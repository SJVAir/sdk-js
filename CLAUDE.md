# CLAUDE.md

Guidance for agents working in this repository.

## What this is

`@sjvair/sdk` is the TypeScript client for SJVAir's API (`/api/2.0/...`),
published on JSR. It's a **Deno 2** project with no build step. Five projects
use it: the mobile app, monitor-map, map-sdk, the data dashboard and the web
widget. The server is sjvair.com.

## Rules

- **Never publish without the user's explicit yes for that specific publish.**
  Publishing a GitHub release (`gh release create`) and running `deno publish`
  both publish to JSR. One yes never carries over to the next, even later in the
  same session or as the natural next step of a task. Stop, ask, and wait.
- **No PR just for a version bump.** The bump goes in the branch that carries
  the work (the feature branch, or the release branch when there is one).
- **No extra branches for small changes** _(the user, 2026-12-15)_: a docs fix
  or other small change goes on the branch the work is already happening on, not
  a new branch and PR of its own.
- **Work on a branch, and merge only through a GitHub PR with the user's
  explicit yes.** PRs have no CI, so run the checks below first and say what you
  ran.
- **Don't turn on the account test (`TEST_ACCOUNTS=1`) against a shared server
  without asking.** It registers a user, sends a real text to `TEST_PHONE`, and
  deletes the user.
- **No flakes** _(the user, 2026-12-16: "if there was an error, fix the
  error")_. A test that fails only under load or only sometimes has a real
  cause: find it and fix it. Don't rerun, retry or defer it. Raise a time limit
  only when the work is measured to need it; a limit that hides a hang is not a
  fix. This includes CI reruns (`gh run rerun --failed`).
- **Check before designing** _(the user, 2026-12-17)_. Before proposing any
  option, read the code it touches in every repo involved (other repos
  read-only) and say what you checked. Before stating what exists, read it.
- **Don't design around breaking another SJVAir repo** _(the user, 2026-12-17)_.
  The user owns them all and updates and releases them together. A new message
  key, option or changed signature is fine: put things where they belong
  (map-sdk names its own presets' labels), list the change in the release notes,
  and tell the coordinator, so the other repo adopts it in its own session.
- **This repo is public.** Don't describe an unfixed security problem in it. Ask
  the user where it goes.

## Deferred work and notes

- **`DEFERRED.md`** holds everything deferred here, breaking changes for the
  next major version included. When something is deferred, in a spec, a review
  or the code, add it in the same change, with why and what should trigger
  revisiting it. Entries leave only by being done, or dropped by the user.
  Search it for due triggers before starting work.
- **`docs/working-notes.md`** has the lessons on tests, fixtures, types and
  publishing. Read it before adding an endpoint or preparing a release.
- **`README.md`** explains request options, defaults, headers and errors to
  people who use the SDK.
- **`CHANGELOG.md`** says what each release adds, changes and breaks. Add a line
  under the upcoming version in the PR that makes the change.
- **`api-urls.md`** lists which API endpoints are wrapped. Update it when you
  add one.
- **`docs/superpowers/`** holds specs and plans, named `YYYY-MM-DD-<topic>`. SDK
  work has its spec here, even when another project asked for it.

## Commands and checks

```sh
# Before a PR: these need no server
deno fmt --check
deno lint
deno check mod.ts
deno publish --dry-run

# One test file that needs no server
deno test lib/datetime/mod_test.ts

# Everything: needs a local sjvair.com at 127.0.0.1:8000 and a .env
deno test --allow-net --allow-env --env-file

# One file that needs the server
deno test --allow-net --allow-env --env-file lib/monitors/mod_test.ts

# Against the live site
TEST_REMOTE=1 deno test --allow-net --allow-env --env-file
```

Twenty-nine test files need no server; `docs/working-notes.md` has the command
that runs them all.

For the rest, copy `.env.template` to `.env` and fill in:

| Variable                          | Purpose                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| `TEST_MONITOR_ID`                 | A monitor that exists on the server you test against (local and production ids differ) |
| `TEST_LATITUDE`, `TEST_LONGITUDE` | A place for the closest-monitor tests                                                  |
| `TEST_PHONE`                      | A phone number for the account test. It must be set even when that test is off         |
| `TEST_ACCOUNTS`                   | `1` runs the account test (see "Rules"); skipped otherwise                             |
| `TEST_LOCATION_CCL_ID`            | Optional: a known cdss-ccl location code, for the locations round trip                 |

Steps that need data a local copy may lack are skipped with a note. `deno.json`
excludes `.worktrees/`, so a run from the root doesn't run every worktree's
tests.

## Architecture

Each part of the API has a folder:

```
lib/<domain>/
  mod.ts         # Re-exports the public API
  get_*.ts       # One file per function
  types.ts       # Types, derived from the schemas
  schema.ts      # Zod schemas (or a schemas/ folder)
  *_test.ts      # Tests; mod_test.ts is usually the live one
  fixtures/      # Captured responses
```

Every public file is listed in `deno.json`'s `exports`. Add new ones there.

### HTTP layer (`lib/http/`)

- **`httpRequest`** is the raw `fetch` wrapper. **`apiCall`** adds an optional
  response handler, and **`jsonCall`** unwraps the API's `{ data: T }`.
  **`paginatedApiCall`** fetches all pages at once and returns one array.
- **Every function that fetches takes a trailing `options?: RequestOptions`**
  (`getMonitors` names it `requestOptions`): a `signal`, and extra `fetch`
  fields in `init`. Pass it on. An aborted call rejects with the signal's own
  reason.
- **Headers apply in this order,** the last one winning: the built-in CSRF
  header, the defaults from `setRequestDefaults`, the function's own, then the
  caller's `options.init`.
- **The CSRF header** goes only on same-origin writes from a page that has the
  cookie.
- **Account functions take an optional `apiToken`.** Without one, they rely on
  the session cookie.
- **Errors never carry secrets.** `error.cause.init` has the authorization, CSRF
  and body values replaced by `"[redacted]"`. Keep it that way.
- **`setOrigin(url)`** points every request at another server.

### Import aliases

`$http`, `$datetime` and `$testing` point to `lib/http/mod.ts`,
`lib/datetime/mod.ts` and `lib/testing.ts`.

## Conventions

- **What belongs in the SDK** _(the user, 2026-11-11)_: SJVAir's shared API,
  meaning public data and the site-wide account features any app could use. An
  endpoint that exists for one app's own feature lives in that app, built on
  `@sjvair/sdk/http`, and moves here once a second app needs it. The dashboard's
  saved dashboards are the example.
- **No fallbacks for older servers.** A field the server now always sends is
  required in its schema: no `.optional()`, `.default()` or `?? {}` just in
  case, and no tests that older responses still parse. Use `.optional()` or
  `.nullable()` only when the current server really omits a field or sends
  `null`.
- **Release as soon as the work is done; no betas** _(the user, 2026-12-15)_. A
  release that needs a server change can go out before that change is live: say
  in `CHANGELOG.md` which sjvair.com PR it needs, and that its new calls fail
  against www.sjvair.com until that PR is deployed. Fixes found later are patch
  releases.
- **Types come from the Zod schemas.** Never write one by hand when a schema
  exists:

  ```ts
  import type { infer as zinfer } from "zod";
  export type MonitorData = zinfer<typeof monitorDataSchema>;
  ```

- **Search params** are `Record<string, string | string[]>`. Convert numbers and
  dates to strings first. An array is sent as repeated params.
- **Responses keyed by name** (such as `monitors/meta`) get a wrapper class with
  an `asIter` property, as `MonitorsMeta` and `RegionsMeta` have.
- **Every module file** starts with a JSDoc block that has an `@example Usage`
  and the `@module` tag.
- **Tests that check a response** use `getSimpleValidationTest(schema)` from
  `$testing`, which fails on a mismatch. Tests that need no server stub `fetch`
  with `lib/http/fetch_stub_test_utils.ts`, and don't import `$testing`.

## Publishing

Only with the user's yes (see "Rules").

1. Set `version` in `deno.json` and add the release to `CHANGELOG.md`, in a
   `chore: Release <version>` commit.
2. After the PR merges, create the GitHub release on the merge commit:
   `gh release create v<version> --target <merge commit> --title <version>
   --notes-file <that version's CHANGELOG section>`.
   That makes the tag, and the workflow (`.github/workflows/publish.yml`, on
   `release: published`) checks that the tag matches `deno.json`'s version, then
   runs `deno publish`. Pushing a tag alone publishes nothing. A draft release
   publishes when it's published.

**Branches** _(the user, 2026-10-25; narrowed 2026-12-15)_: `main` matches the
latest published release. A release with **one feature** uses that feature's
branch alone: its PR into `main` carries the bump, and its merge commit gets the
release. A **`release/<version>` branch** made from `main` is only for a release
that gathers **several** feature branches: they go into it, and it merges into
`main` at the release. Only urgent fixes to the current release go straight to
`main`, as a patch version, and are then merged into any open release branch.
