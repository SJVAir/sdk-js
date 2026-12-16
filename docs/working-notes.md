# Working notes

Things that cost time while building the SDK and that the code doesn't say on
its own. `CLAUDE.md` has the rules and the architecture. Add a note here when
something would catch the next person too.

## Tests

- **The tests that need no server** are the files that don't import `$testing`:

  ```sh
  git ls-files 'lib/*_test.ts' | while read -r f; do
    grep -q '\$testing' "$f" || echo "$f"
  done | xargs deno test --allow-env
  ```

- **The rest need a running sjvair.com and a `.env`.** A worktree needs its own
  copy, or `--env-file=../../.env`. `lib/testing.ts` exits when a `TEST_*`
  variable is missing.
- **The account test sends a real text and writes to the server.** It runs only
  with `TEST_ACCOUNTS=1`. Never turn it on against a shared server without
  asking.
- **A live test can fail because local data is missing,** such as current PM2.5
  readings for `closest/`. Check that the data exists, and try the same test on
  `main`, before calling it a bug.
- **Live tests check what comes back.** They warn when there's nothing, and
  never require a count.
- **A live test of a new optional parameter passes against an older server,**
  which ignores it. Only a test of the response, or of the metadata, notices.

## Fixtures

- **Compare before recapturing.** Diff the live response with the fixture
  (`jq -S`), and add the new keys as text. Overwriting the file brings in local
  differences, such as the default pollutant or a `127.0.0.1` link, and turns
  `101.0` into `101`.
- **A fixture built from a spec holds the builder's wording.** Recapture it once
  the server runs the change. `jq --indent 2 .` keeps `1.0` as sent, and the
  diff then shows only the descriptions and source links. A recapture can also
  reorder keys, so compare with `jq -S`.

## Checking the server's shape

- **Read the server's views, forms and serializers,** in sjvair.com's
  `camp/api/v2/`. The OpenAPI file leaves some parameters out.
- **Read the helpers and docstrings too,** not only the keys. A color ramp's
  meaning, for example, shows only in the code.
- **A cached response can be older than the server's code.** Rule that out
  before calling a schema wrong.
- **Errors carry the status at `error.cause.result.status`,** and a 400's
  details at `error.cause.details`.
- **Schemas build types; calls don't validate replies.** A function returns the
  server's JSON as it comes (see "Responses aren't checked" in `DEFERRED.md`);
  the Zod schemas are checked only in tests. So a required key can't break a
  client at runtime: against a server without it, the value is just `undefined`.
  Required versus optional is a typing choice. Fixtures captured from a real
  server are what keep the types true.

## Types

- **A new required field breaks anyone who builds that type by hand** (map-sdk's
  `NO_SCALE` is one). List it as Breaking.
- **An option where "none" means "everywhere"** needs an overload for `X | null`
  as well as the strict ones. Test it with a variable of the union type.
- **Forms that can't be combined** name each other's keys as `?: never`. Branch
  on `!== undefined`, not on `in`.
- **`deno doc` doesn't show comments on the members of a union.** Check them
  with `--json`.

## Editing docs

- **`deno fmt` re-wraps Markdown and comments.** A scripted edit can miss its
  anchor afterwards, and a `@ts-expect-error` can end up on the wrong line.
  Search for the text again after formatting.

## Who uses what

- **Follow re-exports when looking for callers.** The mobile app's
  `src/lib/api.ts` re-exports the whole SDK, so its code never imports
  `@sjvair/sdk` directly. It uses all of `account`.
- monitor-map uses only the subscriptions from `account`, and data-dashboard
  only the details.

## Publishing

Every publish needs the user's own yes (`CLAUDE.md`).

- **The npm mirror lags JSR** by minutes, and its `latest` tag can lag longer.
  After `5.2.0-beta.1` (the last beta; betas stopped on 2026-12-15) it pointed
  at the beta until the next final release.
- **The GitHub release is the publish** (since 2026-12-16). Creating it on the
  merge commit makes the tag and starts the workflow. Releases before 5.3.0 were
  published by a tag push, and 5.3.0 and 5.4.0 got their GitHub releases
  afterwards.
