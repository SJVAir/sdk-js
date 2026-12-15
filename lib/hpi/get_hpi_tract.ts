/**
 * A utility function for fetching one census tract's Healthy Places Index record.
 *
 * @example Usage
 * ```ts
 * import { getHPITract } from "@sjvair/sdk/hpi/get_hpi_tract";
 *
 * const tract = await getHPITract("06019000101");
 * console.log(tract.name);
 * // Prints: Census Tract 1.01, Fresno County
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { HPITract } from "./types.ts";

/**
 * Fetches one census tract's Healthy Places Index record.
 *
 * @param code The tract's census code (the tract region's `external_id`).
 * @param query Optional: which tract boundaries (`year`).
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The tract's record.
 */
export async function getHPITract(
  code: string,
  query?: { year?: "2010" | "2020" },
  options?: RequestOptions,
): Promise<HPITract> {
  const searchParams: Record<string, string> = {};
  if (query?.year !== undefined) searchParams.year = query.year;
  return await jsonCall<HPITract>({
    url: `hpi/3.0/${encodeURIComponent(code)}`,
    searchParams,
    options,
  });
}
