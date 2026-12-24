# Changelog

## 5.6.0 (2026-12-24)

The methane calls need a server running
[sjvair.com #377](https://github.com/SJVAir/sjvair.com/pull/377); they fail
against www.sjvair.com until it is deployed. The phone verification fix needs no
server change. Additive, no code changes needed to upgrade from 5.5.

### Added

- `@sjvair/sdk/emissions`: Carbon Mapper's methane sources with a plume in the
  last 12 months.
  - `getRecentMethaneSources(query)`: the sources as GeoJSON points, each with
    its newest plume (image, box, date and rate). Filter by `region`, by
    `lat`/`lng`/`radius`, and by `sector`.
  - `getEmissionsMeta()`: the sector groups' labels and colors, the credit that
    must be shown with the data, the window's label and the explorer links.
  - `methaneLinkUrl(methane, link, values)`: fills a link to the Facility
    Emissions explorer. The explorer asks signed-out visitors to sign in.
  - The types `RecentMethaneSourceCollection`, `RecentMethaneSourcesQuery`,
    `MethanePlume`, `MethaneMeta`, `MethaneGroup` and their kin.
- A `LICENSE` file with the MIT text.

### Fixed

- `sendPhoneVerification()` failed with a 400 "Malformed request.", so no code
  was sent. It now sends a JSON body with its `Content-Type`.

## 5.5.0 (2026-12-16)

Describes a key that sjvair.com
[#375](https://github.com/SJVAir/sjvair.com/pull/375) adds to HPI meta; a server
without #375 leaves `texts.field_percentile` `undefined`. Calls don't validate
replies, so nothing fails at runtime. Code that builds HPI meta `texts` itself,
such as test fakes, adds `field_percentile`; nothing else changes from 5.4.

### Added

- `texts.field_percentile` in `getHPIMeta()`: the percentile sentence for a
  single field ("Better than {percent} of California census tracts"). The
  overall score keeps `texts.percentile`. Both have a `{percent}` placeholder.

## 5.4.0 (2026-12-16)

Describes a key that sjvair.com
[#373](https://github.com/SJVAir/sjvair.com/pull/373) adds to the dataset
catalog; www.sjvair.com sends it once #373 is deployed, and until then
`display.format` is `undefined` there. Calls don't validate replies, so nothing
fails at runtime. Code that builds a `DatasetCatalog` itself, such as test
fakes, adds `format: null` to each `display`; nothing else changes from 5.3.

### Added

- `display.format` on each catalog entry type (`getDatasetCatalog()`): `percent`
  (a 0-1 fraction: multiply by 100, then add the units `%`), `number` or
  `currency`; `null` shows the value as is. Only the Healthy Places Index sets
  one.

## 5.3.0 (2026-12-15)

Needs a server running
[sjvair.com #374](https://github.com/SJVAir/sjvair.com/pull/374) (each HPI meta
field's `column`); the HPI calls already need #370, so they fail against
www.sjvair.com until both are deployed. Additive, no code changes needed to
upgrade from 5.2.

### Added

- `HPIFieldInfo.column` (`getHPIMeta()`'s `fields`): the key of the field's
  value in an `HPITract`; its percentile is `<column>_p` when `percentile` is
  true. Read it rather than keeping an id-to-column map. It is a plain string so
  a field the SDK doesn't know yet still parses.

## 5.2.0 (2026-12-15)

Needs a server running sjvair.com #370 (the Healthy Places Index endpoints);
until it is deployed, the HPI calls fail against www.sjvair.com. Additive, no
code changes needed to upgrade from 5.1.

### Added

- `@sjvair/sdk/hpi`: the Healthy Places Index by census tract, with
  `getHPIMeta()` (groups, 43 fields, texts and scales; `HPIMeta`),
  `getHPIValues(field)` (one field for every tract), `getHPITracts(query)`
  (tract records, every page) and `getHPITract(code, query)` (one tract), and
  the types `HPIField`, `HPITract`, `HPIValues` and their kin. The meta also
  carries `outline` (a one-level scale for the least healthy 25% of tracts) and
  `texts.no_score_label`; its `fields` and `scales` are keyed by any string, so
  a field the server adds later doesn't fail parsing.

## 5.1.0 (2026-12-15)

Needs a server running the sjvair.com weather-stations change; additive, no code
changes needed to upgrade from 5.0.

### Added

- `getMonitors(entryType, { dataset })`: with `"weather"`, lists CIMIS weather
  stations with their latest reading (`current/<entry_type>/?dataset=`). New
  `MonitorsCurrentOptions`; `MonitorsAtOptions` gains `dataset?: never`.
- `getWeatherMeta()` (`monitors/weather/meta/`): the weather colour scales
  (temperature, humidity, dew point, wind speed, precipitation as a day's total)
  and notes, with the types `WeatherMeta` and `WeatherNote`.

## 5.0.0 (2026-11-25)

5.0.0 wraps the sjvair.com release on sjvair.com `develop`. It needs a server
running that branch: the SDK keeps no fallbacks for older server responses. It
is published before that branch reaches production, so until the sjvair.com
deploy, 5.0.0 (JSR's `latest`) doesn't work against www.sjvair.com; use 4.7.0
there until then. (The deploy was on 2026-11-25, so 5.0.0 works there now.) It
was called 4.8.0 through 4.8.0-beta.6; the call changes below made it a major
version.

Betas: **5.0.0-beta.1** (2026-11-04): everything below except the documents
removal and the entry-bounds change. **5.0.0-beta.2** (2026-11-04): adds the
entry-bounds change (bounds sent as given, `wholeDays` replaces `exact`). (#44)
**5.0.0-beta.3** (2026-11-04): adds the `monitors/meta/` change (`levels`
removed, `school_guidelines` added), the forecast `color` / `aqi_category`
change (#45), `label_plural`, the `searchRegionPlaces` rows and the
`getMonitorsList` region filter (#46). **5.0.0-beta.4** (2026-11-05): adds
`name_template` and `regionDisplayName` (#50), and leaves repo-only files out of
the published package (#48). **5.0.0-beta.5** (2026-11-05): adds
`getPesticidesForPlace` (#51), `getWeatherStationsForPlace` and the CIMIS
weather entry types (#52), `getSmokeForPlace` (#53), and `sum` on monitor
summary rows (#54), for the Get data layers. **5.0.0-beta.6** (2026-11-07):
pesticide place filters by id (with product, narrowing, several categories and
method `none`), `pesticidePlaceFilterErrors`, `getPesticidesMeta`,
`searchPesticides`, the new pesticide row fields, and catalog `aggregate` (#56,
for sjvair.com #316, #317 and #318). **5.0.0-beta.7** (2026-11-08):
`getMonitorAlertCurrent` and the `monitors/meta/` `alerts` field (#58, for
sjvair.com #319). **5.0.0-beta.8** (2026-11-09): scale averaging fields, daily
figures and `is_final` on summary rows, the open-day fetchers and merges (#59,
for sjvair.com #320 and #321). **5.0.0-beta.9** (2026-11-11): the documents
removal (#60) and `source` / `external_id` on `getPesticideLocations` features
(#61, for sjvair.com #331). **5.0.0-beta.10** (2026-11-12): monitor groups,
entry descriptions and `published` on `monitors/meta/` (#62, for sjvair.com
#332). **5.0.0-beta.11** (2026-11-15): the `type` scope on the bulk region
summaries (#63, for sjvair.com #334) and the `place` region type removal (#64).
**5.0.0-beta.12** (2026-11-16): `getActivePesticideNotices`, the
`pesticides/meta/` `notes`, `badges`, `links` and `notice_filters`, and the
open-ended location `source` / `type` (#65, for sjvair.com #335).
**5.0.0-beta.13** (2026-11-16): `getPesticideSections`, `getPesticideTownships`,
`getPesticideSectionDetails`, the `pesticides/meta/` `years`, `ramp` and
`scales`, and `aerial_ground` on spray notices (#66, for sjvair.com #336, #337
and #338). **5.0.0-beta.14** (2026-11-17): the `pesticides/meta/` explorer
`links` and `link_params`, `pesticideLinkUrl`, and the
`getPesticideSectionDetails` value filters and `month` (#68, for sjvair.com
#339). **5.0.0-beta.15** (2026-11-18): the period daily statistic (#69, for
sjvair.com #342). **5.0.0-beta.16** (2026-11-21): the bulk monitor `type`
option, catalog `monitor_types` and valley-wide pesticide use (#70, for
sjvair.com #350). **5.0.0-beta.17** (2026-11-22): location groups on
`regions/meta/` and valley-wide `getPesticideLocations` (#71, for sjvair.com
#351).

### Breaking

- `LocationTypeMeta` (and `locationTypeMetaSchema`) requires `group`, and
  `RegionsMetaData` (and `regionsMetaSchema`) requires `location_groups`: code
  that builds these as literals must list them. Needs a server running
  sjvair.com #351. (from beta.17, #71)
- `PesticideLocationsArea`'s forms each name the other forms' keys as `never`,
  so passing two areas at once (e.g. `bbox` and `region`, even through a
  variable) no longer compiles. The SDK sent only the first of them before,
  while the server would have used the region or point. (from beta.17, #71)
- `PesticidesForPlace.place` (and `pesticidesForPlaceSchema`'s `place`) is
  `Place | null`: `null` for the whole valley. `getPesticidesForPlace` called
  with a place still types `place` as `Place`, but code that takes a
  `PesticidesForPlace` and reads `.place` must handle `null`. Needs a server
  running sjvair.com #350. (from beta.16, #70)
- `DatasetCatalogEntry` (and `datasetCatalogEntrySchema`) requires
  `monitor_types`: code that builds catalog entries as literals must list it.
  Needs a server running sjvair.com #350. (from beta.16, #70)
- `Scale` requires `period_statistic` and `period_statistic_label`, and
  `MonitorSummary` / `RegionSummary` require `daily_statistic_mean`,
  `daily_statistic_days` and `daily_statistic_expected_days`: code that builds
  these as literals must list them. Needs a server running sjvair.com #342.
  (from beta.15, #69)
- `LocationSource` and `LocationType` (and `locationSourceSchema` /
  `locationTypeSchema`) accept any string as well as the known values, so a new
  server value no longer fails `/regions/locations/` or `/pesticides/locations/`
  (or `regions/meta/`'s `location_types`). Code that assigns them to the old
  closed union stops compiling, and a `switch` over them can no longer be
  checked for exhaustiveness (`never`): keep a `default` branch for unknown
  values.
- `RegionType` (and `regionTypeSchema`) no longer includes `"place"`. The server
  has had no place regions since 2026-09-25 (sjvair.com migration
  `regions/0009_delete_place_regions`), so nothing it sends uses that type. Code
  that names `"place"` as a region type stops compiling. (#64)
- `monitors/meta/` entries no longer have `levels`. `EntriesMeta.levels`,
  `EntriesMeta.asIter`, `SJVAirEntryLevel` and `sjvairEntryLevelMetaSchema` are
  removed. Use `scale` instead: a legacy level's `name` is the scale level's
  `key`. (#45)
- `getHMSSmoke(options)` and `getHMSFire(options)` are now
  `getHMSSmoke(query?, options?)` and `getHMSFire(query?, options?)`. Pass
  `undefined` for the query to keep today's data:
  `getHMSSmoke(undefined, {
  signal })`. Plain-JS callers of the old form lose
  their request options without an error. (#40)
- `getRegionDetails(regionId, options)` is now
  `getRegionDetails(regionId, query?, options?)`. (#40)
- Entry date ranges (`getMonitorEntries`, `getMonitorEntriesCSVUrl`,
  `getValidDateRange`) send the bounds you give unchanged; they no longer widen
  two bounds within five minutes of each other to whole Pacific days. Pass
  `wholeDays: true` to round a range out to whole Pacific days. `exact`
  (5.0.0-beta.1 and earlier betas) is removed.
- `searchRegionPlaces` returns `RegionPlaceMatch[]` instead of `RegionData[]`:
  rows have no boundary geometry (only `bbox`; use `getRegionDetails`) and carry
  their containing `county` (`null` on county rows). (#46, sjvair.com #308)
- Metadata fields the server now always sends are required in the schemas, e.g.
  `getRegionsMeta` needs `location_types` and `buffers`. (#39, #40)
- Pesticide rows and catalog entry types have new required fields: chemicals
  `preferred_name`, `display_name` and `placeholder`; products `display_name`
  and `cdpr_fumigant`; commodities `display_name`; catalog entry types
  `aggregate`. Code that builds these objects by hand (mocks, fixtures) must add
  them. (#56)
- `monitors/meta/` has new required fields: `monitor_groups`, `group` on each
  monitor type, `description` on each entry type, and `published` on each
  monitor type's entries. Code that builds these objects by hand (mocks,
  fixtures) must add them. (#62)

- `@sjvair/sdk/documents` is removed. It shipped only in prereleases
  (4.8.0-beta.2 to 5.0.0-beta.8); the client moved into the data-dashboard repo
  (decided 2026-11-11). See "What belongs in the SDK" in `CLAUDE.md`. (#60)

### Added

- `regions/meta/` location groups: `location_groups` (`LocationGroup`: `key`,
  `label`, `order`), each location type's `group` (`LocationGroupKey`:
  `"school"` or `"child_care"`, or any newer key), and
  `RegionsMeta.location_groups` and `asIter.locationGroups` (sorted by `order`).
  Needs a server running sjvair.com #351. (from beta.17, #71)
- `getPesticideLocations` with no area (`getPesticideLocations()`, or with only
  `type` / `county`) returns every location in the valley. `radius` and `buffer`
  without their area no longer compile (the server answers 400). Needs a server
  running sjvair.com #351. (from beta.17, #71)
- `type` on the bulk monitor summaries (`getMonitorSummariesBulkHourly` through
  `getMonitorSummariesBulkYearly`, and `getMonitorSummariesBulkDailyOpen`): one
  monitor type id or several, sent as repeated `type` params. Only those types
  are returned; the opt-in `cimis` is reachable only when named (its raw series,
  for the weather entry types). An unknown type is a 400 with code
  `invalid_choice`. The new `MonitorTypeId` type suggests the known ids and
  accepts any string, so the `monitors/meta/` `type` values pass without a cast.
  (from beta.16, #70)
- `DatasetCatalogEntry.monitor_types`: the sorted monitor type ids that make a
  dataset (weather: `["cimis"]`), or `null` for datasets not made by monitors.
  Its values are what the bulk `type` takes. (from beta.16, #70)
- `getPesticidesForPlace(null, filters)` returns the whole valley's monthly and
  yearly use, with the same filters and counting, and `place: null`. A
  `PlaceRef | null` value is accepted as it is (the result's `place` is then
  `Place | null`). (from beta.16, #70)
- `MonitorSummary` / `RegionSummary` (single and bulk) rows have
  `daily_statistic_mean`, `daily_statistic_days` and
  `daily_statistic_expected_days` (`number | null`). (from beta.15, #69)
- `Scale.period_statistic` and `Scale.period_statistic_label`, the
  `PeriodStatistic` type. (from beta.15, #69)
- The monthly, quarterly, seasonal and yearly summary lists now include the
  current period's row (through yesterday, `is_final: false`). (from beta.15,
  #69)
- `getPesticidesMeta` gains the Pesticides Explorer link templates:
  `links.section_page`, `section_records`, `section_notices`,
  `section_notices_past` and `chemical_page` (absolute URLs with `{id}`), and
  `link_params`, the query parameters each takes and the value (`from`) that
  fills each one. `pesticideLinkUrl(meta, link, id, values?)` fills one by the
  server's rule. New types: `PesticideLinkKey`, `PesticideLinkSource`,
  `PesticideLinkParam`, `PesticideLinkValues`. (from beta.14, #68)
- `getPesticideSectionDetails` takes the map's value filters (`chemical_id`,
  `product_id`, `commodity_id`, `aerial_ground`, `category`, `iarc_group`) and
  `month`, which narrows only the top lists. (from beta.14, #68)
- `getPesticideSections` (`pesticides/sections/`) and `getPesticideTownships`
  (`pesticides/townships/`): the pesticide-use map's MTRS sections and PLSS
  townships as GeoJSON FeatureCollections, each feature with its year's totals
  (and the `compare` year's as `*_prev`). Sections need an area: a `bbox`, a
  `lat` / `lng` / `radius`, or a `region` / `buffer`; townships take an optional
  `bbox` or `region`. Both take `PesticideUseFilters` (`year`, `month`,
  `compare`, the id filters, `county`, `aerial_ground`, `narrow`, `category`,
  `iarc_group`), `geometry: false` for values only, and `classes: true` for the
  valley-wide color classes (`classes`, typed present when asked for: per
  figure, `breaks`, `min` and one fill per class in `colors`). New types include
  `PesticideUseFilters`, `PesticideSectionsArea`, `PesticideSectionCollection`,
  `PesticideTownshipCollection` and `PesticideUseClasses`.
- `getPesticideSectionDetails` (`pesticides/sections/<id>/`): one section's
  totals by year and month and its top chemicals (with their `badges` keys),
  products and commodities. Type `PesticideSectionDetail`.
- `getPesticidesMeta` gains `years` (years with use data, newest first), `ramp`
  (the maps' color ramp and `no_data` color) and `scales` (by id; the
  `spray-notice` scale, one category level, in the same shape as
  `getHMSMeta().scales`).
- `getActivePesticideNotices` (`pesticides/notices/active/`): the map's spray
  notices as a GeoJSON FeatureCollection. `date` (a Pacific day) returns the
  notices active that day, each with `past`. Each notice also has
  `aerial_ground`, its method as the filter codes it (`G`, `A`, `F`, `O` or
  `none`; from beta.13, sjvair.com #338). Filters take ids (`chemical_id`,
  `product_id`), `aerial_ground`, `category`, `iarc_group`, `narrow`, `county`,
  `bbox` and `region` / `buffer`.
- `getPesticidesMeta` gains `notes` (explainer notes keyed by note key),
  `badges` (the classification badges in display order, each naming its note),
  `links.spraydays_signup` and `notice_filters`. New types: `PesticideNote`,
  `PesticideBadge`, `PesticideBadgeKey`.
- The bulk region summaries (`getRegionSummariesBulkHourly` through
  `getRegionSummariesBulkYearly`, and `getRegionSummariesBulkDailyOpen`) can
  take `type` as their scope in place of `region`: every current region of one
  type that has a boundary, the set `/regions/geojson/` draws (`type: "tract"`;
  no retired regions, no old-vintage tracts). A config takes exactly one of
  `region` or `type`: `RegionSummaryBulkRequestConfig` and
  `RegionSummaryBulkOpenRequestConfig` are now unions over the new
  `RegionSummaryBulkScope`, and `type` is a `RegionSummaryBulkType` (any
  `RegionType` but `land_use`). Existing `region` calls compile and behave
  unchanged. A `type` request needs sjvair.com `develop` with the type scope.
  (#63)
- `monitors/meta/` gains `monitor_groups`, the groups monitor types are listed
  under (`MonitorGroup`: `key`, `label`, `order`), read through
  `MonitorsMeta.monitor_groups` and `asIter.monitor_groups` (sorted by `order`);
  `group` on each monitor type (a `monitor_groups` key, or `null`);
  `description` on each entry type (`EntriesMeta.description`, `null` for
  weather and `particulates`); and `published` on each monitor type's entries
  (whether the map endpoints show that pair). Required. (#62, for sjvair.com
  #332)
- `getPesticideLocations` features gain `source` (`"cde-public"`,
  `"cde-private"` or `"cdss-ccl"`) and `external_id` (the location's permanent
  code within its source) in `properties`, as on `Location`. Required. (#61, for
  sjvair.com #331)
- Scales gain `averaging_hours` (`24`, `1`, `8` or `null`), `daily_statistic`
  (`"mean_24h"`, `"max_1h"`, `"max_8h"` or `null`: the daily summary row field
  that judges a day against the scale) and `daily_statistic_label` (its
  translated display text, or `null`). Required on every scale. New
  `DailyStatistic` type. (sjvair.com #320)
- Summary rows (monitor and region, single and bulk, every resolution) gain
  `max_1h`, `max_8h` and `mean_24h` (`number | null`; set only on daily rows,
  and only the one the scale's `daily_statistic` names) and `is_final` (the row
  can't change anymore). Required. `row[scale.daily_statistic]` types as
  `number | null`. (sjvair.com #320, #321)
- Open days: `getMonitorSummariesDailyOpen`, `getRegionSummariesDailyOpen`,
  `getMonitorSummariesBulkDailyOpen` and `getRegionSummariesBulkDailyOpen` fetch
  today's daily rows so far, plus yesterday's until its nightly row exists
  (`.../daily/open/`; always `is_final: false`). `mergeOpenDays` and
  `mergeBulkOpenDays` (new `@sjvair/sdk/open-days`, also exported from
  `monitors` and `regions`) merge them into stored daily rows: the stored row
  wins on a shared day. Read `is_final: false` on today as "so far", on an
  earlier day as "not final yet", and a missing row as "no data". (sjvair.com
  #321)
- `getMonitorAlertCurrent(monitorId)`: the result of the server's latest
  10-minute alert run for a monitor, keyed by entry type
  (`monitors/<id>/alerts/current/`): the 60-minute average (or an hourly feed's
  latest reading), its level, the window, the reading counts, the same
  evaluation an hour earlier (`previous`), and `evaluated_at`. `status` is `ok`,
  `insufficient`, `no_data` or `pending`; every other field is `null` when there
  is no stored result (`pending`, or `no_data` for an inactive monitor). A
  missing key means the pair isn't evaluated. `previous` carries `status`,
  `value`, `level` and `latest_timestamp`; equal current and previous
  `latest_timestamp`s mean both come from the same reading (a lagging hourly
  feed), so there is no trend.
- `monitors/meta/` entries gain `alerts`: the alert run's `window`,
  `min_coverage`, `stage`, `processor` and `expected_interval` override, or
  `null` when the pair isn't evaluated.
- `sum` on monitor summary rows (and bulk rows): the total of the period's
  values, e.g. precipitation, ETo and ETr. Region summary rows do not carry it.
- `getSmokeForPlace`: the smoke over a region or monitor by day, with the
  heaviest density and the coverage of each (`hms/smoke/place/`).
- `getWeatherStationsForPlace`: the weather stations inside a region, or the
  nearest ones, for a region or monitor (`monitors/weather/place/`).
- `MonitorEntryType` includes the CIMIS weather types (`dewpoint`,
  `soiltemperature`, `windspeed`, `winddirection`, `precipitation`,
  `solarradiation`, `netradiation`, `vaporpressure`, `eto`, `etr`).
- Catalog entry types gain `aggregate`: how their values roll up over time,
  `"sum"`, `"mean"`, or `null` when they never roll up. Required. (#56,
  sjvair.com #318)
- Metadata: the dataset catalog and available pollutants (`getDatasetCatalog`),
  `getCoverage`, scales, the region hierarchy, and the HMS, forecast and
  CalHeatScore metas.
- Regions and locations by official code (`getRegionsByCode`,
  `getLocationsByCode`), any number of codes (sent 100 per request). (#40)
- `getRegionsGeoJSON`, with code lists of any length (#40), and
  `getRegionDetails` `buffer`, with the choices in `getRegionsMeta().buffers`.
  (#40)
- Location name search (`searchLocations`) and `getPesticideLocations`.
- Point and monitor modes for `lookupRegionPlace`, and a `dataset` option for
  `getMonitorsList`.
- Forecasts and CalHeatScore, including by place.
- `getPesticidesForPlace`: monthly and yearly pesticide use for a region or
  monitor, with chemical, commodity, product, category, narrowing, IARC group,
  application method and year filters. Needs a server running sjvair.com #310
  and #316. **Changed since 5.0.0-beta.5:** `chemical` and `commodity` take our
  ids (the list endpoints' `id`, a `string`), not CDPR codes, which the server
  now refuses. New: `product`, `narrow`, `category` as a list (any of them), and
  `aerial_ground: "none"` (no reported method). `pesticidePlaceFilterErrors`
  reads the codes of a rejected filter (`invalid`, or `not_found` for an id
  whose row is gone). (#56)
- `getPesticidesMeta`: labels and descriptions for the pesticide filters
  (`pesticides/meta/`), the catalog `meta_url` of both pesticide datasets. (#56,
  sjvair.com #316)
- `searchPesticides`: one page of chemical, product or commodity matches by name
  (`pesticides/search/`), for pickers. (#56, sjvair.com #316)
- Chemical rows gain `preferred_name`, `display_name` and `placeholder`; product
  rows gain `display_name` and `cdpr_fumigant`; commodity rows gain
  `display_name` (the name in sentence case). All required. (#56, sjvair.com
  #316, #317 and earlier)
- HMS smoke and fire by day or date range (`{ date }` or `{ start, end }`),
  region and smoke density. (#40)
- `@sjvair/sdk/calenviroscreen`: tract scores by region (`getCalEnviroScreen`)
  and for one tract (`getCalEnviroScreenTract`), for CES 4.0 and 5.0. (#40)
- `monitors/meta/` entries gain `school_guidelines`
  (`EntriesMeta.school_guidelines`, types `SchoolGuidelines` and
  `SchoolActivity`): outdoor activity guidelines for schools, `null` except for
  `pm25`. (#45)
- `getMonitorsList({ region })`: the monitors in one or more regions (by region
  id; several give the union). (#46, sjvair.com #308)
- Region types in `regions/meta/` gain `label_plural`, the type's plural label
  in Title Case (e.g. "Counties"). (#46, sjvair.com #307)
- Region types in `regions/meta/` gain `name_template`, how to show a region of
  that type (e.g. "ZIP {name}"; `null` shows the plain name), and
  `regionDisplayName(region, meta)` fills it in, falling back to `name`. (#50,
  sjvair.com #309)

### Changed

- Entry date ranges send zone-aware bounds and snap days in Pacific time.
- By-code lookups return only the codes asked for.
- Forecast `color` is the AQI scale level's color for `aqi_value` (it was a
  blended gradient), and `aqi_category` is that level's label. The types are
  unchanged. (#45)
- The published package leaves out repo-only files: `docs/` (specs and plans),
  `CLAUDE.md`, `DEFERRED.md`, `api-urls.md`, `.env.template` and `.github/`.
  5.0.0-beta.1 to beta.3 include them.
