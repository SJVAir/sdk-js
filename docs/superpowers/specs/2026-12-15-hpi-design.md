# `@sjvair/sdk/hpi` — design

Status: draft, 2026-12-15. For `@sjvair/sdk` `5.2.0`. The overall design
(approved by the user on 2026-12-15) is data-dashboard's
`docs/superpowers/specs/2026-12-15-hpi-design.md`; the server half is
sjvair.com's `docs/superpowers/specs/2026-12-15-hpi-dashboard-api-design.md` (a
PR stacked on sjvair.com #365). This wraps those endpoints. Released only after
they are live in production ("No fallbacks for older servers": the server change
comes first).

## Module

`lib/hpi/` with `mod.ts`, one `get_*.ts` per function, `schemas/mod.ts`,
`types.ts`, tests and fixtures; exported as `@sjvair/sdk/hpi` in `deno.json` and
re-exported from the root `mod.ts`. `api-urls.md`, `README.md` (if it lists
modules) and `CHANGELOG.md` (5.2.0, "Added") are updated.

| Function                         | Endpoint                                   | Returns                                                                             |
| -------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `getHPIMeta(options?)`           | `hpi/3.0/meta/`                            | `HPIMeta` (a wrapper with `asIter`, like `RegionsMeta`, over `fields` and `scales`) |
| `getHPIValues(field, options?)`  | `hpi/3.0/values/?field=`                   | `HPIValues`: `{ field, tracts: Record<string, HPITractValue> }`                     |
| `getHPITracts(query?, options?)` | `hpi/3.0/` (all pages, `paginatedApiCall`) | `HPITract[]`                                                                        |
| `getHPITract(code, options?)`    | `hpi/3.0/<code>/`                          | `HPITract`                                                                          |

- `field` is typed `HPIField`, a string union of the catalog ids the server spec
  lists (`"hpi-score"` … `"hpi-other-race"`), so callers get completion; the
  schema accepts only those.
- `getHPITracts`'s query:
  `{ year?: "2010" | "2020"; region_id?: string; within_mode?: WithinMode;
  hpi__gte?: number; … }`
  (the range filters #365 declares), each converted to strings. `year` defaults
  to the server's (2020) by omission.
- `getHPITract` sends `encodeURIComponent(code)` (unlike
  `getCalEnviroScreenTract`; sdk-js `DEFERRED.md`) and takes `{ year? }`.
- `HPITract` holds every column #365's serializer sends plus `name`, with `null`
  where the server sends it (every numeric field is nullable; `urban_type` is a
  string).
- Every function takes the trailing `options?: RequestOptions`. Every module
  file has the JSDoc block with `@example Usage` and `@module`.

## Why it's additive

Only new exports and a new module. No existing schema or type changes, so no
caller's object literal or exhaustive `switch` breaks. The catalog schema
(`lib/meta/schemas/dataset_catalog.ts`) already takes an empty `resolutions`
(`z.array(resolutionSchema)`; CalEnviroScreen's `ces-score` sends `[]` today)
and any dataset id, so `hpi` in the catalog needs no SDK change.

## Tests

- No-server tests (stubbed `fetch`): each function's URL and query string, the
  tract code encoding, the schemas against fixtures (built from the server spec,
  recaptured once the local server runs the branch), `null`s and a not-scored
  tract.
- Live tests (`$testing`, `getSimpleValidationTest`): run against a local
  sjvair.com serving the server branch; they warn and pass when HPI isn't
  imported.

## Release

`release/5.2.0` from `main`; the feature PR goes into it; the bump and
`CHANGELOG.md` go in a `chore: Release 5.2.0` commit on that branch. The tag and
publish need the user's yes, after the server endpoints are live in production.

## Spec 2 additions (2026-12-15)

- The meta gains two keys from the server: `outline` (a `Scale` with one level,
  `least-healthy`, for outlining the least healthy 25% of tracts) and
  `texts.no_score_label`. `HPIMeta` exposes `outline`.
- Group ids (`groups[].entry_types`, `entry_type`), the `fields` and `scales`
  keys and the values response's `field` are plain strings, so the server can
  add a field without breaking parsing. `HPI_FIELDS` and `HPIField` are
  unchanged and still type the function parameters, and the fixture's keys are
  still tested to equal `HPI_FIELDS`.
