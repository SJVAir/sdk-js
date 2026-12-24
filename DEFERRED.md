# Deferred work

The register of SDK work that has been decided or proposed but not done yet.
Each entry says when and why it was deferred, and what should trigger revisiting
it. Add an entry in the same change that defers something. Items leave this file
only by being done, or dropped by the user (moved to "Dropped", with a reason).
Search it for due triggers before starting work.

Some entries were kept in data-dashboard's `DEFERRED.md` and moved here on
2026-12-14.

## Do first

Both were waiting for the dashboard's launch, which was on 2026-11-25.

- **Checks on pull requests.** _Raised 2026-11-07 and 2026-11-15 by the user._
  The only workflow publishes a tag, so a PR shows no checks and everything
  depends on a local run.
  - **Possible now, without changing a test:** `deno fmt --check`, `deno lint`,
    `deno check mod.ts`, `deno publish --dry-run`, and the 21 test files that
    don't import `$testing`. Those need no server and no test variables (261
    tests in about a second, 2026-12-14). `docs/working-notes.md` has the
    command.
  - **Later:** the other 22 files. They need a running sjvair.com or the
    `TEST_*` variables, and the account test also needs a real phone and a code
    typed at a prompt. Redo them with a stubbed fetch and captured fixtures
    (`lib/http/fetch_stub_test_utils.ts`), and keep the live steps as an opt-in
    layer.

  **Revisit now** for the first part. **Revisit** the second part when a test
  hits a shared server by mistake, or a change ships without a local run.

- **The open-day tests still skip the live site.** _Deferred 2026-11-09 (#59)._
  `lib/monitors/mod_test.ts` and `lib/regions/mod_test.ts` pass
  `ignore: isRemote`, because production didn't serve those endpoints yet. It
  does now. Remove it, with the comment above `isRemote`, then run both files
  with `TEST_REMOTE=1`.

## Breaking changes (next major version)

None open.

## Not wrapped yet

- **`pesticides/notices/archive/`.** _Deferred 2026-11-16 by the user (pesticide
  map spec, `docs/superpowers/specs/2026-11-16-pesticide-map-design.md`)._ The
  server serves archived spray notices (past the grace period, by `year`,
  `month` or `date`, with the same features as `notices/active/`), but nothing
  calls it yet. Wrapping it now would guess at a caller's needs.

  **Revisit when** an app needs past spray notices (e.g. a map or chart of
  notices older than the active window).

- **CDPR codes in the pesticide map functions.** _Deferred 2026-11-16 by the
  user (5.0.0-beta.12 and 13)._ `getActivePesticideNotices`,
  `getPesticideSections` and `getPesticideTownships` filter by id
  (`chemical_id`, `product_id`, `commodity_id`) and `aerial_ground`. They leave
  out the server's CDPR-code `chemical`, `product` and `commodity`, and
  SprayDays' `method`. Nothing needs them, and adding them later isn't a
  breaking change.

  **Revisit when** an app needs to filter by CDPR code, such as a Pesticides
  explorer built on the SDK.

- **HPI list filters beyond the overall score.** _Deferred 2026-12-15._
  `getHPITracts` takes region scoping, the score and percentile ranges, the
  quartile and the least-healthy flag. It leaves out the server's `exact`, `lt`
  and `gt` comparisons on `hpi` and `hpi_p`, and the range filters on the
  policy-area and indicator percentiles (`economic_p`, `education_p`,
  `social_p`, `transportation_p`, `neighborhood_p`, `housing_p`,
  `clean_enviro_p`, `insurance_p`, `pm25_p`, `ozone_p`, `dieselpm_p`), as
  sjvair.com's `HPI3Filter` declares them (camp/api/v2/hpi/filters.py, #365).
  The dashboard needs only region scoping and the overall score, percentile and
  least-healthy filters, and adding the rest later isn't a breaking change.

  **Revisit when** a caller needs to filter tracts by another percentile or by
  an exact or strict comparison.

- **Every methane source, and a source's older plumes.** _Deferred 2026-12-24
  (methane plumes spec,
  `docs/superpowers/specs/2026-12-24-methane-plumes-design.md`)._
  `emissions/methane/geojson/` and `emissions/methane/sources/<id>/plumes/`
  serve the Facility Emissions explorer's own maps. Maps built on the SDK show
  only each recent source's newest plume, and link to the explorer for the rest
  (the user, 2026-12-23).

  **Revisit when** an app needs the older sources or plumes itself.

## Behavior

- **Responses aren't checked against their schemas.** _Deferred 2026-10-19._ SDK
  calls return the server's data as it comes. That's how an outdated
  `airAlertSchema` went unnoticed after the server dropped two fields. Checking
  would change how every call behaves.

  **Revisit when** a wrong type from the server causes a bug in an app, or at
  the next major version.

- **Subscription levels are incomplete.** _Noted 2026-10-19._
  `monitorSubscriptionSchema.level` starts at `unhealthy_sensitive`, but the
  server also accepts `good` and `moderate` (and treats both as Moderate).

  **Revisit with** the SDK work for the dashboard's alert rules.

- **A `Content-Type` with a charset isn't recognized.** _Deferred 2026-10-28._
  `parseBody` (`lib/http/requests.ts`) compares the whole header, so
  `application/json; charset=utf-8` fails to parse. SJVAir's server doesn't send
  one.

  **Revisit if** the server, or a proxy in front of it, adds a charset.

- **Ask the user before the API starts redirecting writes, or an app is served
  from another origin than the API.** _Noted 2026-10-21._ How the SDK sends its
  CSRF header needs a review first.

## Packaging and docs

- **`deno doc --lint` errors.** _Noted 2026-11-04; recounted 2026-12-14._ It
  reports 411 on `mod.ts` (Deno 2.9.7): 366 public types that refer to something
  not exported, mostly their Zod schemas, and 45 missing comments. Publishing
  isn't blocked.

  **Revisit if** the generated docs on JSR matter to someone, or `deno publish`
  starts to require it.

## Small follow-ups

Minor findings from reviews, left for later. Each is small and safe to pick up
any time.

- **The shared GeoJSON point type is loose.** _Found 2026-12-24 (review of the
  methane module)._ `geoJSONPointSchema` (`lib/schema.ts`) infers `type` as any
  literal and `coordinates` as `number[]`, so a feature that uses it (HMS fire,
  the spray notices) can't be assigned to a GeoJSON type without a cast. The
  methane sources declare their own exact point. Tightening the shared one
  changes other modules' types, so code that builds them by hand may need
  changes.

  **Revisit when** someone next works on a module that uses it, or a caller has
  to cast.

- **Small follow-ups from the pesticide map reviews.** _Deferred 2026-11-16
  (final reviews of sdk-js #65 and #66, graded minor)._
  - `CHANGELOG.md`'s Added entry for `getActivePesticideNotices` doesn't list
    every new type (`DatedPesticideNoticeCollection`, the notice property
    types).
  - `regions/meta/`'s `location_types` is typed with the three known keys
    required, while the schema accepts a meta that lacks one (the user chose to
    keep it, 2026-11-16).
  - `getPesticideSections`' `compare` doc doesn't say the `*_prev` fields are
    absent when `compare` equals the year or with `year: "all"`.
  - No township fixture carries an outline (the captured one uses `geometry=0`),
    so the township geometry is never schema-checked.
  - The meta test asserts the exact ramp (8 colors, `#f0f0f0`), which the server
    calls provisional; its `shades_valley` check sits in the ramp step.
  - `pesticideSectionDetailSchema` writes the year union inline instead of
    reusing `PesticideMapYearSchema`.

  **Revisit when** someone next works on the pesticide map wrappers, or the
  server's ramp or township geometry changes.

- **Small follow-ups from the SDK quick batch review.** _Deferred 2026-11-04
  (final review of sdk-js #40, graded minor)._
  - No test aborts a batched lookup after some chunks have already answered (the
    current abort tests abort before any chunk settles). The behavior is right
    (the reviewer checked it with a scratch test); nothing guards it.
  - `getRegionsGeoJSON` with `external_id` as one comma-joined string of more
    than 100 codes is still one request, which the server refuses with a 400.
    Split the string and batch it like an array, or document the string form as
    one code.
  - With `version` typed as the whole `CESVersion` union (e.g. from a select),
    `getCalEnviroScreen`'s query accepts `year` for 5.0 and the result is a
    union of both shapes. Overloads or a JSDoc note would tighten it.
  - `getCalEnviroScreenTract` puts the tract code in the URL path unencoded.
    Census codes are digits, so it's safe today; `encodeURIComponent` would make
    it safe for user input.

  **Revisit when** someone next works on the regions batching or the
  CalEnviroScreen module, or a caller hits one of these.

- **Every county on multi-county place search rows.** _Deferred 2026-11-04 by
  the user (sjvair.com #308 keeps one `county` per `regions/places/search/`
  row)._ A region that straddles counties names only one. When the server adds a
  `counties` list, `regionPlaceMatchSchema` and `RegionPlaceMatch` follow.
  sjvair.com owns the server half.

  **Revisit when** sjvair.com adds `counties` to place search rows.

- **Two leftovers from the session sign-in types.** _Deferred 2026-10-27
  (review)._ Bare `b.api_token;` statements exist only to hold a
  `@ts-expect-error`. A caller that passes a value typed as `UpdateUserForm` or
  `ChangePasswordConfig` now gets the union return type. No app does.

  **Revisit if** a caller like that appears.

## Dropped

None yet.
