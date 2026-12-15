/**
 * A utility function for listing Healthy Places Index tract records from the SJVAir API.
 *
 * @example Usage
 * ```ts
 * import { getHPITracts } from "@sjvair/sdk/hpi/get_hpi_tracts";
 *
 * // The tracts inside Fresno County in the least healthy 25%
 * const tracts = await getHPITracts({
 *   region_id: "5nO2A8",
 *   within_mode: "contained",
 *   least_healthy_25pct: true,
 * });
 * console.log(tracts.length);
 * ```
 *
 * @module
 */
import { paginatedApiCall, type RequestOptions } from "$http";
import type { HPITract, HPITractsQuery } from "./types.ts";

/**
 * Fetches Healthy Places Index records for census tracts, every page.
 *
 * @param query Optional filters: boundary year, a region, score ranges, quartile.
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The matching tracts' records.
 */
export async function getHPITracts(
  query?: HPITractsQuery,
  options?: RequestOptions,
): Promise<HPITract[]> {
  const searchParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) searchParams[key] = String(value);
  }
  return await paginatedApiCall<HPITract>({
    url: "hpi/3.0",
    searchParams,
    options,
  });
}
