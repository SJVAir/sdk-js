# Weather stations (SDK 5.1.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** `@sjvair/sdk` 5.1.0 lets a caller list CIMIS weather stations with
their latest reading (`getMonitors(entryType, { dataset: "weather" })`) and
fetch the weather colour scales (`getWeatherMeta()`), all additive.

**Architecture:** `getMonitors`'s second argument becomes a union of the
existing `MonitorsAtOptions` and a new `MonitorsCurrentOptions`; it branches on
`options?.timestamp !== undefined`. `getWeatherMeta` is a copy of `getHMSMeta`'s
shape in `lib/monitors/`, with a Zod schema that reuses `scaleSchema`.
Request-shape tests stub `fetch` in files that need no server; live steps go in
`lib/monitors/mod_test.ts`.

**Tech Stack:** Deno 2, TypeScript, Zod 4, `@std/assert`, JSR.

**Spec:** `docs/superpowers/specs/2026-12-14-weather-stations-design.md` (server
side:
`../sjvair.com/.worktrees/weather-stations/docs/superpowers/specs/2026-12-14-weather-stations-api-design.md`).

Read `CLAUDE.md`, `docs/working-notes.md` and `DEFERRED.md` before starting.
Work in `/home/alex/workspace/sjvair/sdk-js/.worktrees/weather-stations` on
`feat/weather-stations` (based on local `release/5.1.0`, which equals
`origin/main` at `a419d35`).

## Global Constraints

- All changes are additive: no existing signature, schema field or default
  changes; nothing becomes required.
- `export interface MonitorsCurrentOptions { dataset?: string; timestamp?: never; region?: never; bbox?: never }`;
  `MonitorsAtOptions` gains `dataset?: never`.
- `getMonitors<T extends MonitorEntryType>(entryType: T, options?: MonitorsAtOptions | MonitorsCurrentOptions, requestOptions?: RequestOptions)`.
  `options?.timestamp !== undefined` → `monitors/<t>/at/` (unchanged); else
  `monitors/<t>/current/`, with `?dataset=` only when `dataset` is set.
- `getMonitors("pm25")` and every existing `at/` call send the same request as
  before.
- `dataset` doc comment: same name and meaning as `getMonitorsList`'s:
  `"weather"` lists CIMIS weather stations; `"air-quality"` is the default; an
  unknown dataset rejects with a 400.
- `getWeatherMeta(options?: RequestOptions): Promise<WeatherMeta>`, URL
  `monitors/weather/meta`.
- `WeatherMeta = { scales: Record<string, Scale>; notes: Record<string, WeatherNote> }`,
  `WeatherNote = { key: string; text: string; applies_to: string[] }`, both
  inferred from Zod schemas (`zinfer`), never hand-written.
- No fallbacks for older servers: no `.optional()`/`.default()` on fields the
  server sends.
- `deno.json` `version` `5.1.0`; CHANGELOG "Added: `getMonitors` `dataset`
  option; `getWeatherMeta`".
- Every module file starts with a JSDoc block with `@example Usage` and
  `@module`.
- No `deno publish` (except `--dry-run`), no tags, no merges, no GitHub
  releases. No AI attribution in commits or the PR.

## Review Focus

1. **`dataset: ""`** — a blank string sends no `dataset` param and hits
   `current/` exactly like `getMonitors("pm25")`, matching `getMonitorsList`
   (`if (dataset)`), instead of earning the server's 400. Pinned in Task 1
   ("blank dataset sends nothing").
2. **`{}` / `{ dataset: undefined }`** — compile now (they didn't before) and
   must send the bare `current/` request with no query string. Pinned in Task 1.
3. **Mixed forms** — `{ timestamp, dataset }`, `{ dataset, region }`,
   `{ dataset, bbox }` must not compile; a variable typed as the union must.
   Pinned in Task 1 (type-level test).
4. **An entry type the dataset doesn't produce**
   (`getMonitors("pm25", { dataset: "weather" })`) resolves to `[]`, not a
   rejection (`getMonitors` has no empty-list check, unlike `getMonitorsList`).
   Pinned in Task 1 (stub) and Task 3 (live).
5. **Unknown dataset** — rejects, with `error.cause.result.status === 400`, and
   never silently returns air-quality rows. Pinned in Task 3 (live). It is also
   the step that notices a server without the sjvair.com branch
   (`docs/working-notes.md`: an older server ignores new params).

---

### Task 1: `getMonitors` takes `dataset`

**Files:**

- Modify: `lib/monitors/get_monitors.ts` (types `MonitorsAtOptions` at lines
  65-74, function at 85-114, and the module JSDoc example)
- Create: `lib/monitors/get_monitors_test.ts` (needs no server: must not import
  `$testing`)
- Modify: `lib/request_options_forwarding_test.ts` (rows near line 195)
- Modify: `deno.json` (`"version": "5.1.0"`), `CHANGELOG.md`, `api-urls.md`

**Interfaces:**

- Produces: `MonitorsCurrentOptions` (exported from
  `lib/monitors/get_monitors.ts`, so also from `lib/monitors/mod.ts` and
  `mod.ts` through the existing `export *`); `getMonitors` signature as in
  Global Constraints.

- [ ] **Step 0: Format and commit the docs first.** The committed spec isn't
      `deno fmt`-clean, so `deno fmt --check` fails before any code changes. Run
      `deno fmt docs/superpowers/ && deno fmt --check`, then
      `git add docs/superpowers && git commit -m "docs: weather stations plan; format the spec"`.

- [ ] **Step 1: Write the failing tests** in
      `lib/monitors/get_monitors_test.ts`. Imports: `assertEquals` from
      `@std/assert`, `setOrigin` from `$http`, `jsonResponse, stubFetch` from
      `../http/fetch_stub_test_utils.ts`, `getMonitors` and the two option types
      from `./get_monitors.ts`. Call `setOrigin("http://127.0.0.1:8000")` at the
      top (as `lib/open_days_fetch_test.ts` does). Each test stubs with
      `stubFetch(() => jsonResponse({ data: [] }))` and restores in `finally`.

  - `"getMonitors with dataset calls current/ with ?dataset="`:
    `getMonitors("temperature", { dataset: "weather" })` →
    `pathname === "/api/2.0/monitors/temperature/current/"`,
    `searchParams.get("dataset") === "weather"`,
    `searchParams.has("timestamp") === false`.
  - `"getMonitors without options sends no query string"`:
    `getMonitors("pm25")`, `getMonitors("pm25", {})`,
    `getMonitors("pm25", { dataset: undefined })` → each call's pathname is
    `/api/2.0/monitors/pm25/current/` and `url.search === ""`.
  - `"getMonitors blank dataset sends nothing"`:
    `getMonitors("pm25", { dataset: "" })` →
    `searchParams.has("dataset") === false`, pathname ends `/current/`.
  - `"getMonitors with an unproduced entry type resolves empty"`:
    `assertEquals(await getMonitors("pm25", { dataset: "weather" }), [])`.
  - `"getMonitors at/ is unchanged"`:
    `getMonitors("pm25", { timestamp: "2026-10-22T07:00:00.000Z", region: ["a", "b"], bbox: [1, 2, 3, 4] })`
    → pathname `/api/2.0/monitors/pm25/at/`, `getAll("region")` `["a", "b"]`,
    `bbox` `"1,2,3,4"`, `has("dataset") === false`.
  - `"getMonitors option forms don't combine"` (type-level only, never called,
    as in `lib/hms/query_test.ts:113`):

    ```ts
    const _check = (either: MonitorsAtOptions | MonitorsCurrentOptions) => {
      getMonitors("pm25", either);
      // @ts-expect-error: at/ takes no dataset
      getMonitors("pm25", { timestamp: "2026-01-01", dataset: "weather" });
      // @ts-expect-error: current/ takes no region
      getMonitors("pm25", { dataset: "weather", region: "r" });
      // @ts-expect-error: current/ takes no bbox
      getMonitors("pm25", { dataset: "weather", bbox: [0, 0, 1, 1] });
    };
    ```

- [ ] **Step 2: Run, expect failure**

  Run: `deno test --allow-env lib/monitors/get_monitors_test.ts` Expected:
  type-check fails (`MonitorsCurrentOptions` not exported; `{ dataset }` not
  assignable).

- [ ] **Step 3: Implement** in `lib/monitors/get_monitors.ts`: add
      `MonitorsCurrentOptions` (with the `dataset` doc comment from Global
      Constraints, and one-line comments on the `never` keys: "Only for `at/`"),
      add `dataset?: never` to `MonitorsAtOptions` ("`at/` takes no dataset"),
      widen `options`. Branch on `options?.timestamp === undefined` (not
      `!options`, not `in`) for the current path; send
      `searchParams: { dataset }` only when `options.dataset` is truthy,
      otherwise no `searchParams`. Update the `@param options` text and add a
      third line to the module example:
      `const stations = await getMonitors("temperature", { dataset: "weather" });`
      with a one-line "Prints CIMIS weather stations shaped as above" comment.

- [ ] **Step 4: Add the forwarding row** in
      `lib/request_options_forwarding_test.ts` after `"getMonitors (at)"`:
      `["getMonitors (dataset)", (o) => getMonitors("temperature", { dataset: "weather" }, o)]`.

- [ ] **Step 5: Run, expect pass**

  Run:
  `deno test --allow-env lib/monitors/get_monitors_test.ts lib/request_options_forwarding_test.ts`
  Expected: all pass.

- [ ] **Step 6: Version, changelog, api-urls**
  - `deno.json`: `"version": "5.1.0"`.
  - `CHANGELOG.md`: new top section `## 5.1.0 (unreleased)` with a short lead
    ("Needs a server running the sjvair.com weather-stations change; additive,
    no code changes needed to upgrade from 5.0."), then `### Added` with:
    "`getMonitors(entryType, { dataset })`: with `"weather"`, lists CIMIS
    weather stations with their latest reading
    (`current/<entry_type>/?dataset=`). New `MonitorsCurrentOptions`;
    `MonitorsAtOptions` gains `dataset?: never`."
  - `api-urls.md` line 91: `- [x] \`/api/2.0/monitors/<entry_type>/current/\`
    (\`?dataset=\`)`.

- [ ] **Step 7: Format, lint, commit**

  ```bash
  deno fmt && deno lint
  git add lib/monitors/get_monitors.ts lib/monitors/get_monitors_test.ts lib/request_options_forwarding_test.ts deno.json CHANGELOG.md api-urls.md
  git commit -m "feat(monitors): getMonitors dataset option for current/"
  ```

---

### Task 2: `getWeatherMeta`

**Files:**

- Create: `lib/monitors/schemas/weather_meta.ts`,
  `lib/monitors/get_weather_meta.ts`, `lib/monitors/fixtures/weather_meta.json`,
  `lib/monitors/weather_meta_test.ts` (needs no server: must not import
  `$testing`)
- Modify: `lib/monitors/schemas/mod.ts`, `lib/monitors/types.ts`,
  `lib/monitors/mod.ts`, `deno.json` (`exports`),
  `lib/request_options_forwarding_test.ts`, `CHANGELOG.md`, `api-urls.md`

**Interfaces:**

- Consumes: `scaleSchema` from `lib/meta/schemas/mod.ts` (as
  `lib/hms/schemas/hms_meta.ts` does).
- Produces: `weatherNoteSchema`, `weatherMetaSchema` (from
  `lib/monitors/schemas/mod.ts`); types `WeatherNote`, `WeatherMeta` (from
  `lib/monitors/types.ts`); `getWeatherMeta` (from
  `lib/monitors/get_weather_meta.ts`, `lib/monitors/mod.ts`, `mod.ts`, and JSR
  export `./monitors/get_weather_meta`).

- [ ] **Step 1: Get the fixture.** Check the local server runs the sjvair.com
      `feat/weather-stations` branch:
      `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/2.0/monitors/weather/meta/`.
  - `200`:
    `curl -s http://127.0.0.1:8000/api/2.0/monitors/weather/meta/ | jq . > lib/monitors/fixtures/weather_meta.json`.
    Check no `127.0.0.1` URL leaked into it (`grep -c 127.0.0.1` → 0; the
    `source.url`s are external pages).
  - Anything else: build it by hand from the sjvair.com spec's "The scales"
    tables (five scales `temperature`, `humidity`, `dewpoint`, `windspeed`,
    `precipitation`, in that order; every `Scale` field present:
    `kind: "range"`, levels `tier: null`, `guidance: ""`, `opacity: null`,
    `value: null`, `averaging_hours`/`daily_statistic`/`daily_statistic_label`/
    `period_statistic`/`period_statistic_label` `null`; units `°F`, `%`, `°F`,
    `mph`, `in`; `source: null` for temperature, humidity and precipitation, an
    NWS `{ name, url }` for dewpoint and windspeed; a short `description` per
    level) and `notes.siting` with the spec's exact text and
    `applies_to: ["temperature", "humidity", "dewpoint"]`, wrapped in
    `{ "data": ... }`. Write "Hand-built from the sjvair.com spec; recapture" in
    the commit message, and in Task 4 recapture it if the server is up then
    (compare with `jq -S` first, `docs/working-notes.md` "Fixtures").

- [ ] **Step 2: Write the failing test** `lib/monitors/weather_meta_test.ts`,
      modelled on `lib/hms/meta_test.ts` but without `$testing`: validate with
      `weatherMetaSchema.parse(data)` (it throws on a mismatch) and
      `scaleSchema.parse(scale)` per scale.
      `const data = fixture.data as unknown as WeatherMeta;` with the same "JSON
      imports widen string literals" comment. One
      `Deno.test("Module: Weather Meta", async (t) => ...)` with steps:
  - `"fixture matches the schema"`: both parses succeed;
    `assertEquals(Object.keys(data.scales), ["temperature", "humidity", "dewpoint", "windspeed", "precipitation"])`;
    `data.scales.temperature.levels[0].key === "freezing"` with `min === null`,
    `max === 32`; `data.notes.siting.applies_to` equals
    `["temperature", "humidity", "dewpoint"]`.
  - `"calls monitors/weather/meta and unwraps the data"`:
    `stubFetch(() => jsonResponse(fixture))`, `await getWeatherMeta()`,
    `stub.calls[0].url.pathname === "/api/2.0/monitors/weather/meta/"`, and the
    result's scale keys equal the fixture's.
  - `"rejects a response without notes"`:
    `weatherMetaSchema.safeParse({ scales: data.scales }).success === false`
    (notes is required: no fallback).

  `setOrigin("http://127.0.0.1:8000")` at the top.

- [ ] **Step 3: Run, expect failure**

  Run: `deno test --allow-env lib/monitors/weather_meta_test.ts` Expected:
  module not found (`./get_weather_meta.ts`, `./schemas/mod.ts` exports).

- [ ] **Step 4: Implement**
  - `lib/monitors/schemas/weather_meta.ts`: `weatherNoteSchema` (`key`, `text`,
    `applies_to:
    z.array(z.string())`) and `weatherMetaSchema`
    (`scales: z.record(z.string(), scaleSchema)`,
    `notes: z.record(z.string(), weatherNoteSchema)`), each with an explicit
    `interface ... extends
    z.ZodObject<...>` type annotation and member doc
    comments, exactly as `hms_meta.ts` writes it (JSR's slow-types rule needs
    the annotations). Add `export * from "./weather_meta.ts";` to
    `lib/monitors/schemas/mod.ts`.
  - `lib/monitors/types.ts`: `WeatherNote = zinfer<typeof weatherNoteSchema>`
    ("A note shown under the scales it `applies_to`") and
    `WeatherMeta = zinfer<typeof weatherMetaSchema>` ("The metadata returned
    from monitors/weather/meta"), importing the schemas as the file already
    does.
  - `lib/monitors/get_weather_meta.ts`: JSDoc module block like
    `get_hms_meta.ts` (example
    `const { scales, notes } = await getWeatherMeta();` printing the five keys),
    then `jsonCall<WeatherMeta>({ url: "monitors/weather/meta", options })`.
    Doc: scales keyed by entry-type id (no scale for wind direction), notes
    keyed by note key.
  - `lib/monitors/mod.ts`: `export * from "./get_weather_meta.ts";`
    (alphabetical, before `get_weather_stations_for_place.ts`).
  - `deno.json` `exports`:
    `"./monitors/get_weather_meta": "./lib/monitors/get_weather_meta.ts"` after
    `./monitors/get_monitors_meta`.
  - `lib/request_options_forwarding_test.ts`: import it and add
    `["getWeatherMeta", (o) => getWeatherMeta(o)]` after `"getMonitorsMeta"`.

- [ ] **Step 5: Run, expect pass**

  Run:
  `deno test --allow-env lib/monitors/weather_meta_test.ts lib/request_options_forwarding_test.ts && deno check mod.ts`
  Expected: all pass, check clean.

- [ ] **Step 6: Changelog and api-urls**
  - `CHANGELOG.md` 5.1.0 `### Added`: "`getWeatherMeta()`
    (`monitors/weather/meta/`): the weather colour scales (temperature,
    humidity, dew point, wind speed, precipitation as a day's total) and notes,
    with the types `WeatherMeta` and `WeatherNote`."
  - `api-urls.md`:
    `- [x] \`/api/2.0/monitors/weather/meta/\``before the`weather/place/` line.

- [ ] **Step 7: Format, lint, commit**

  ```bash
  deno fmt && deno lint
  git add lib/monitors deno.json lib/request_options_forwarding_test.ts CHANGELOG.md api-urls.md
  git commit -m "feat(monitors): getWeatherMeta"
  ```

---

### Task 3: Live tests against the sjvair.com branch

**Files:**

- Modify: `lib/monitors/mod_test.ts` (inside `"Module: Monitors Endpoints"`:
  after the `monitors/?dataset=air-quality` step near line 197, and after the
  bulk open-day `(type)` step near line 574)

**Interfaces:**

- Consumes: `getMonitors` with `MonitorsCurrentOptions` (Task 1),
  `getWeatherMeta`, `weatherMetaSchema` (Task 2),
  `getMonitorSummariesBulkDailyOpen` (existing).

How the live tests reach a server: `lib/monitors/mod_test.ts` calls
`setOrigin("http://127.0.0.1:8000")` unless `TEST_REMOTE` is set; the `TEST_*`
values come from `.env` (the worktree uses the main checkout's:
`--env-file=../../.env`). Do not start or restart the server or containers; if
`127.0.0.1:8000` isn't up or doesn't serve `monitors/weather/meta/` (Task 2 Step
1's curl), stop and ask the user to start it on the sjvair.com
`feat/weather-stations` branch.

- [ ] **Step 1: Add the steps.** Use `validateMonitorLatest`,
      `getSimpleValidationTest(weatherMetaSchema)` and
      `validateMonitorWithSummaries`. Empty answers warn, never fail (working
      notes: no counts).
  - For each of
    `"temperature", "humidity", "dewpoint", "windspeed", "winddirection", "precipitation"`:
    step `` `GET  monitors/${t}/current/?dataset=weather` ``: validate; every
    row `type === "cimis"` and `latest.entry_type === t`; warn "no CIMIS <t>
    readings (local data gap)" when empty.
  - `"GET  monitors/pm25/current/?dataset=weather"`: every row is `cimis` (so
    `[]` today). An older server ignores `dataset` and returns PurpleAir rows,
    which fails this.
  - `"GET  monitors/pm25/current/?dataset=bogus"`: `assertRejects`, then
    `(error as Error).cause.result.status === 400` (the cast pattern at line
    ~545).
  - `"GET  monitors/weather/meta/"`: validate with the meta schema; scale keys
    equal the five ids in order; every scale's levels are contiguous
    (`levels[i].max === levels[i + 1].min`) and keys unique;
    `notes.siting.applies_to` equals the three ids. No `isUnavailable` skip: on
    this branch a 404 is a real failure.
  - After the bulk open-day `(type)` step, a step with the same
    `ignore: isRemote`:
    `"GET  monitors/precipitation/summaries/daily/open/ (cimis)"`:
    `getMonitorSummariesBulkDailyOpen({ entryType: "precipitation", type: "cimis" })`,
    validate, every monitor `cimis`, every row has
    `typeof row.sum === "number"`; warn when empty.
  - Leave the
    `@defaultValue Every public monitor type (never \`cimis\`)`line in`lib/monitors/get_monitor_summaries_bulk.ts`
    as is; confirm it still reads true.

- [ ] **Step 2: Run against the local branch server**

  Run:
  `deno test --allow-net --allow-env --env-file=../../.env lib/monitors/mod_test.ts`
  Expected: the new steps pass. Known unrelated failures: the `closest/` steps
  when the local data has no current pm25 (they're skipped with a note); confirm
  any other failure also fails on `release/5.1.0` before treating it as
  unrelated.

- [ ] **Step 3: Commit**

  ```bash
  deno fmt && deno lint
  git add lib/monitors/mod_test.ts
  git commit -m "test(monitors): live weather current/ and weather meta steps"
  ```

---

### Task 4: Docs, full checks, push and PR

**Files:**

- Modify: `CLAUDE.md` ("Nineteen test files need no server" → the new count),
  `DEFERRED.md` ("Checks on pull requests": the file and test counts),
  `docs/working-notes.md` (only lessons that cost time),
  `lib/monitors/fixtures/weather_meta.json` (only if it was hand-built)

- [ ] **Step 1: Recapture a hand-built fixture** if Task 2 built it by hand and
      the server now serves `monitors/weather/meta/`: diff `jq -S` of both,
      bring in real differences as text (keep `0.10`-style numbers as the server
      sends them), rerun
      `deno test --allow-env lib/monitors/weather_meta_test.ts`, commit
      `test(monitors): recapture weather meta fixture`. If the server still
      isn't available, add a `DEFERRED.md` entry (dated 2026-12-14): "Recapture
      `lib/monitors/fixtures/weather_meta.json` from the server. Why: hand-built
      from the sjvair.com spec; descriptions and source URLs are the builder's.
      Revisit: when the sjvair.com weather-stations branch runs locally, and
      before the 5.1.0 release."

- [ ] **Step 2: Run every check** (from the worktree):

  ```sh
  deno fmt --check
  deno lint
  deno check mod.ts
  deno publish --dry-run
  git ls-files 'lib/*_test.ts' | while read -r f; do grep -q '\$testing' "$f" || echo "$f"; done | xargs deno test --allow-env
  deno test --allow-net --allow-env --env-file=../../.env lib/monitors/
  ```

  Expected: fmt, lint and check clean; dry run succeeds with no slow-type
  errors; no-server tests all pass (21 files now: count them and the tests from
  the output); `lib/monitors/` live tests pass against the local sjvair.com
  `feat/weather-stations` server, with any known local data gaps named. Record
  each result for the PR.

- [ ] **Step 3: Docs**
  - `CLAUDE.md` and `DEFERRED.md`: update the no-server file count (and
    DEFERRED's test count and date) from the Step 2 output.
  - `docs/working-notes.md`: add a note only for something that cost time (e.g.
    narrowing the `getMonitors` union, or the hand-built fixture). Skip if
    nothing did.
  - Commit: `docs: no-server test count, weather notes`.

- [ ] **Step 4: Push and open the PR** (no attribution in the body).

  ```bash
  git fetch origin
  git rev-parse release/5.1.0 origin/main   # must match; if origin/main moved, stop and ask the user
  git push -u origin release/5.1.0
  git push -u origin feat/weather-stations
  gh pr list -R SJVAir/sjvair.com --head feat/weather-stations --json number,url
  gh pr create --base release/5.1.0 --head feat/weather-stations \
    --title "monitors: getMonitors dataset, getWeatherMeta (sjvair.com #<n>)" --body-file <file>
  ```

  Title and body follow the repo's PR shape (#71): first line "Wraps sjvair.com
  #<n> (the weather-stations API) for 5.1.0." (drop `#<n>` if it has no PR yet,
  and name the branch); `## What changes` (the `dataset` option and
  `MonitorsCurrentOptions`; `getWeatherMeta`, `WeatherMeta`, `WeatherNote`;
  version 5.1.0); `## Breaking` "None: additive."; `## Server
  requirement`
  "Needs a server running sjvair.com's `feat/weather-stations`
  (`current/?dataset=`, `monitors/weather/meta/`); no fallbacks. The release
  waits until that change is live.";
  `## Verification (local; there is no PR CI)` with each Step 2 command and its
  result in plain words, and whether the fixture was captured or hand-built;
  last line: "The spec and plan are in `docs/superpowers/`." Don't merge, tag or
  publish.
