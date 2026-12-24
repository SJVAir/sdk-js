# Methane plumes: `@sjvair/sdk/emissions` (5.6.0)

_2026-12-24, approved by the user._ Wraps the two endpoints sjvair.com
[#377](https://github.com/SJVAir/sjvair.com/pull/377) added, and fixes
`sendPhoneVerification`.

## Why

monitor-map gets a layer of recent Carbon Mapper methane plumes, through a
map-sdk preset. The labels, colors, credit, window and explorer links come from
the server, so the SDK has to carry them as well as the sources.

Separately, `sendPhoneVerification` sent no `Content-Type`. The server's body
parser has none for an empty type and answered 400 "Malformed request.", so no
app could request a verification code.

## What was checked

sjvair.com `af2bcd12` (`camp/api/v2/emissions/`, `camp/apps/emissions/`), its
local server (GETs only), django-resticus (`views.py`, `parsers.py`), map-sdk
and the mobile app.

## Methane

- `getRecentMethaneSources(query?, options?)`: `emissions/methane/recent/`. The
  bare FeatureCollection; the API sends no `data` wrapper.
  - The area is `region`, or `lat` and `lng` with an optional `radius` (1, 3 or
    5 miles; the server uses 1), never both. `buffer` needs an area: the server
    ignores it alone.
  - `sector` is one group key or a list, sent as repeated params.
- `getEmissionsMeta(options?)`: `emissions/meta/`, as `{ methane }`. Facility
  metadata can be added beside it.
- `methaneLinkUrl(meta.methane, link, values)`: fills a link by the
  `pesticides/meta/` rule. `source_area` requires `lat` and `lng` in its type,
  because the page needs both. The fill loop is shared with `pesticideLinkUrl`.
- `null` only where the server sends it: a source's `rate`, `unc` and
  `persistence`; a plume's `image_url`, `rate` and `unc`. `imported` is always a
  date, because the server answers 404 before the first import.
- Group keys and link sources accept values newer than the SDK (`openEnum`).
- The catalog schema doesn't change. Its fixture gets the emissions dataset's
  new `meta_url`.

## Phone verification

It sends `Content-Type: application/json` and `{}`. An empty JSON body is a 400
too. Every other write already sends JSON with a body.

## Approaches

- **An `emissions` module (chosen).** It matches the server's paths and its meta
  document.
- A `methane` module: the meta endpoint covers all of emissions, so it would
  need a second home once facilities are added.
- Form encoding for the phone fix: it works, but would be the SDK's only
  form-encoded call.

## Not wrapped

`methane/geojson/` and `methane/sources/<id>/plumes/` serve the explorer's own
maps, and no client needs them (`DEFERRED.md`).

## Also in this branch

The MIT `LICENSE` file and the removal of the broken `dev` task, both due in
`DEFERRED.md`, and three rules in `CLAUDE.md`.

## Release

It can go out before #377 is deployed. The changelog says the methane calls fail
against www.sjvair.com until then. The phone fix needs no server change.
