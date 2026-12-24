/**
 * A utility function for fetching the emissions metadata from the SJVAir API.
 *
 * @example Usage
 * ```ts
 * import { getEmissionsMeta } from "@sjvair/sdk/emissions/get_emissions_meta";
 *
 * const { methane } = await getEmissionsMeta();
 * console.log(methane.recent.label);
 * // Prints: Plumes seen in the last 12 months
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { EmissionsMeta } from "./types.ts";

/**
 * Fetches what a client needs to draw the emissions data. Only `methane`
 * (Carbon Mapper's sources) so far: the sector `groups` with their labels and
 * colors, the `attribution` every rendering must carry, the `recent` window,
 * and the explorer `links` with their `link_params` (fill a link with
 * `methaneLinkUrl`). Keys are permanent; labels may change. This is the
 * catalog `meta_url` for `emissions`.
 *
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The metadata
 */
export async function getEmissionsMeta(
  options?: RequestOptions,
): Promise<EmissionsMeta> {
  return await jsonCall<EmissionsMeta>({ url: "emissions/meta", options });
}
