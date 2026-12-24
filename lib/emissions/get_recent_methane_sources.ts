/**
 * A utility function for fetching the methane sources with a recent plume
 * (Carbon Mapper's data) from the SJVAir API.
 *
 * @example Usage
 * ```ts
 * import { getRecentMethaneSources } from "@sjvair/sdk/emissions/get_recent_methane_sources";
 *
 * const sources = await getRecentMethaneSources({ sector: "livestock" });
 * for (const { properties } of sources.features) {
 *   console.log(properties.county, properties.plume.date, properties.plume.rate_text);
 * }
 * // Prints: Tulare County 2026-04-16 528 ± 206 kg/h
 * ```
 *
 * @module
 */
import { apiCall, type RequestOptions } from "$http";
import type {
  RecentMethaneSourceCollection,
  RecentMethaneSourcesQuery,
} from "./types.ts";

/**
 * Fetches the methane sources whose newest plume is inside the recent window
 * (`getEmissionsMeta().methane.recent`), as GeoJSON points. Each carries that
 * plume: its image, the box to draw it in, its date and its own rate.
 *
 * Show `getEmissionsMeta().methane.attribution` wherever the data appears.
 *
 * The call rejects with a 404 until the server has imported the data, and with
 * a 400 for an unknown region or sector; the server's message is at
 * `error.cause.result.body.error`.
 *
 * @param query Optional area and sector filters.
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The bare FeatureCollection (the API sends no `data` wrapper)
 */
export async function getRecentMethaneSources(
  query: RecentMethaneSourcesQuery = {},
  options?: RequestOptions,
): Promise<RecentMethaneSourceCollection> {
  const searchParams: Record<string, string | Array<string>> = {};
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    searchParams[key] = Array.isArray(value)
      ? value.map(String)
      : String(value);
  }

  return await apiCall<RecentMethaneSourceCollection>({
    url: "emissions/methane/recent",
    searchParams,
    options,
  });
}
