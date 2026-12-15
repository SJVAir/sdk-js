# Weather stations: SDK support (5.1.0)

_2026-12-14._ What `@sjvair/sdk` adds for the "Weather Stations" map layer. The
layer is designed in map-sdk's
`docs/superpowers/specs/2026-12-14-weather-stations-layer-design.md`; the server
side in sjvair.com's
`docs/superpowers/specs/2026-12-14-weather-stations-api-design.md`.

## Why

map-sdk's new weather-stations store lists CIMIS stations with their latest
reading and colours them from server scales. The API gains `?dataset=weather` on
`current/<entry_type>/` and a new `monitors/weather/meta/`. Callers reach the
API through the SDK, not hand-built URLs.

## Changes (all additive)

### 1. `getMonitors(entryType, { dataset })`

`getMonitors`'s second argument also takes a current-data form:

```ts
export interface MonitorsCurrentOptions {
  /** Same name and meaning as getMonitorsList's `dataset`: "weather" lists CIMIS
   * weather stations; "air-quality" is the default. An unknown dataset rejects with a 400. */
  dataset?: string;
  timestamp?: never;
  region?: never;
  bbox?: never;
}
// MonitorsAtOptions gains `dataset?: never` (at/ doesn't take it).
getMonitors<T>(entryType: T, options?: MonitorsAtOptions | MonitorsCurrentOptions, requestOptions?)
```

- The branch is `options?.timestamp !== undefined` → `at/` (unchanged), else
  `current/` with `?dataset=` when `dataset` is set. `getMonitors("pm25")` and
  every existing `at/` call send the same request as before.
- `dataset` is `string`, as on `getMonitorsList` (the coordinator's ask: same
  name and meaning).
- **Why it's safe:** a new optional field on a new union member.
  `MonitorsAtOptions` gains only `dataset?: never`, which rejects nothing a
  caller passes today. Existing object literals still type-check; no required
  field is added anywhere.
- CIMIS rows already parse: `getMonitorsList({ dataset: "weather" })` returns
  them, and `MonitorLatestType` covers `temperature`, `humidity`, `dewpoint`,
  `windspeed`, `winddirection` and `precipitation`. A live test confirms
  `latest` for each.

### 2. `getWeatherMeta()`

New `lib/monitors/get_weather_meta.ts`, exported from `lib/monitors/mod.ts` and
`deno.json`, shaped like `getHMSMeta`:

```ts
export async function getWeatherMeta(
  options?: RequestOptions,
): Promise<WeatherMeta>;
// WeatherMeta = { scales: Record<string, Scale>; notes: Record<string, WeatherNote> }
// WeatherNote = { key: string; text: string; applies_to: string[] }
```

Types come from a Zod schema reusing `scaleSchema` (`lib/meta/schemas/`, as
`hms_meta.ts` does). A fixture captured from the server branch, and a
stubbed-fetch test.

### 3. The bulk open-day summaries with `type: "cimis"`

`getMonitorSummariesBulkDailyOpen({ entryType: "precipitation", type: "cimis" })`
already exists. Only a live test is added (CIMIS precipitation's today row has
`sum`), and the `type` doc comment's `@defaultValue` line stays true.

## Not changed

No existing signature, schema field or default changes. Nothing becomes
required. No fallbacks for older servers: the release waits until the sjvair.com
change is live (this repo's rule).

## Release

Branch `release/5.1.0` from `main`; this work is a PR into it. `deno.json` 5.1.0
and the `CHANGELOG.md` entry ("Added: `getMonitors` `dataset` option;
`getWeatherMeta`") in the PR. After the server change is live and the user says
yes: merge `release/5.1.0` into `main`, push tag `v5.1.0` (publishes to JSR),
then the GitHub release from that tag. `api-urls.md` lists
`monitors/weather/meta/` and the `dataset` parameter.

## Checks (no CI on PRs)

`deno fmt --check`, `deno lint`, `deno check mod.ts`, `deno publish --dry-run`,
the no-server tests, and the live tests of `lib/monitors/` against a local
server running the sjvair.com branch. The PR says which were run.
