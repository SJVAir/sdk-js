/**
 * A utility function for filling one of the Facility Emissions explorer links
 * that `getEmissionsMeta()` serves in `methane.links` and
 * `methane.link_params`.
 *
 * @example Usage
 * ```ts
 * import {
 *   getEmissionsMeta,
 *   getRecentMethaneSources,
 *   methaneLinkUrl,
 * } from "@sjvair/sdk/emissions";
 *
 * const { methane } = await getEmissionsMeta();
 * const { features: [source] } = await getRecentMethaneSources();
 * const [lng, lat] = source.geometry.coordinates;
 *
 * console.log(methaneLinkUrl(methane, "source_area", { lat, lng }));
 * // Prints: https://www.sjvair.com/tools/emissions/near/methane/?radius=1&lat=37.87879&lng=-121.18782
 * ```
 *
 * @module
 */
import { appendLinkParams } from "../link_params.ts";
import type { MethaneGroup, MethaneLinkKey, MethaneMeta } from "./types.ts";

/**
 * The values that can fill an explorer link's query parameters, keyed by a
 * `link_params` entry's `from`. A value that is `undefined`, `null` or `""` is
 * left off.
 */
export type MethaneLinkValues = {
  /** The latitude of the source's point */
  lat?: number | null;
  /** The longitude of the source's point */
  lng?: number | null;
  /** A sector group's key (a source's `group`) */
  group?: MethaneGroup | null;
  /** A value for a source newer than this SDK */
  [source: string]: string | number | null | undefined;
};

/** The values for `source_area`, whose page needs a whole point */
export type MethaneSourceAreaValues = MethaneLinkValues & {
  lat: number;
  lng: number;
};

type LinkMeta = Pick<MethaneMeta, "links" | "link_params">;

/**
 * Fills an explorer link by the server's rule: for each of the link's
 * `link_params` in order whose `from` value is given, append `param=value`
 * (with `?` when the link has no query yet, `&` otherwise), URL-encoded.
 *
 * @param meta The `methane` part of `getEmissionsMeta()`
 * @param link Which explorer link to fill: `source_area` (the sources within a
 * mile of a point; needs `lat` and `lng`) or `methane_page` (the whole Valley,
 * narrowed to `group` when given)
 * @param values The values the caller has, keyed by `from`
 *
 * @returns The absolute URL
 */
export function methaneLinkUrl(
  meta: LinkMeta,
  link: "methane_page",
  values?: MethaneLinkValues,
): string;
export function methaneLinkUrl(
  meta: LinkMeta,
  link: MethaneLinkKey,
  values: MethaneSourceAreaValues,
): string;
export function methaneLinkUrl(
  meta: LinkMeta,
  link: MethaneLinkKey,
  values: MethaneLinkValues = {},
): string {
  return appendLinkParams(meta.links[link], meta.link_params[link], values);
}
