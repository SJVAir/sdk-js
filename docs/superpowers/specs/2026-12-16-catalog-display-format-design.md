# Catalog `display.format` (5.4.0)

_2026-12-16._ The SDK half of sjvair.com #373 (dmpayton), which adds `format` to
every catalog entry type's `display`.

## Why

The catalog gives the Healthy Places Index percent fields `units: '%'` and
precision 0, but their values are 0-1 fractions, so a client following the
catalog alone shows 0.85 as "1%". #373 adds `display.format`: `percent`
(multiply by 100, then add `%`), `number` or `currency` on HPI, `null` on every
other entry type. `DatasetCatalog`'s type didn't declare it, so TypeScript
clients (the dashboard) couldn't read it without a cast. The key already passed
through at runtime: calls don't validate replies.

## Change

- `datasetEntryDisplaySchema` gains
  `format: z.enum(["percent", "number", "currency"]).nullable()`.
- **Required.** TypeScript code that builds a `DatasetCatalog` (the dashboard's
  test fakes) must add `format: null` to each `display`. Calls return the
  server's JSON unchecked, so a required key can't break a client at runtime;
  against a server without #373 (www.sjvair.com until it is deployed) the value
  is `undefined`, which a check like `format === "percent"` reads like null.
  Required matches every server that has #373 and follows the no-fallbacks rule.
  The user decided this on 2026-12-16, after first weighing an optional key.
- `docs/working-notes.md` says schemas build types and calls don't validate, so
  required versus optional is a typing choice.

## Fixture and tests

- `lib/meta/fixtures/dataset_catalog.json` refreshed from the real catalog of
  sjvair.com `main` with #373 merged (captured in a throwaway container): every
  entry's `format`, the `hpi` dataset (from #370, missing before) and weather's
  `meta_url` (`/api/2.0/monitors/weather/meta/`). `air-quality`'s `available`
  stays `true` (the test database has no `DefaultCalibration` rows); otherwise
  `jq -S` of the fixture equals the capture.
- `lib/meta/display_format_test.ts` (needs no server): HPI entries carry
  `percent`, `number` or `currency` and every other entry `null`; a display
  without `format` fails the schema; an unknown format fails.
- The live catalog test (`lib/meta/mod_test.ts`) fails against a server without
  #373, as it should, and passes once the server has it.
