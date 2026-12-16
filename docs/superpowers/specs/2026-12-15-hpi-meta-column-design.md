# HPI meta: each field's tract-record column (5.3.0)

_2026-12-15._ The SDK half of a change the user decided on 2026-12-15. The
server half is sjvair.com's
`docs/superpowers/specs/2026-12-15-hpi-meta-column-design.md`.

## Why

The dashboard's Neighborhood profile and Ranked tracts widgets read whole tract
records (`getHPITract`, `getHPITracts`), which are keyed by column (`leb`,
`insurance`, …), while meta names fields by entry type id
(`hpi-life-expectancy`, `hpi-healthcare-access`, …). sjvair.com's meta now sends
each field's `column`, so clients don't hardcode an id-to-column map.

## Change (additive)

- `hpiFieldInfoSchema` gains `column: z.string()`: the key of the field's value
  in an `HPITract`; its percentile is `<column>_p` when `percentile` is true.
- **Required.** Production serves no HPI meta yet (`hpi/3.0/meta/` answers 404
  on www.sjvair.com, checked 2026-12-15), and the server PR goes into sjvair.com
  `main` before the promotion that brings HPI to production, so no live server
  sends meta without it.
- **A plain string, not `keyof HPITract`.** Meta's `fields` already accepts ids
  the SDK doesn't know; a field the server adds later would have a column the
  SDK's tract schema lacks, and an enum of tract keys would fail the whole meta.
  The fixture test checks that every known field's column is a tract key.

## Tests and fixtures

- `lib/hpi/fixtures/hpi_meta.json` refreshed from the server branch's real
  `HPI3Meta` reply: the 43 `column` keys, plus the rank scales' `units` now `""`
  (sjvair.com #372, merged before this). `jq -S` of the fixture equals the
  reply.
- A test that each fixture field's `column` is a key of `hpiTractSchema`, that
  `<column>_p` is one exactly when `percentile` is true, and that a meta field
  without `column` fails parsing.
