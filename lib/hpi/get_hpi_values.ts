/**
 * A utility function for fetching one Healthy Places Index field for every tract.
 *
 * @example Usage
 * ```ts
 * import { getHPIValues } from "@sjvair/sdk/hpi/get_hpi_values";
 *
 * const { field, tracts } = await getHPIValues("hpi-score");
 * console.log(field, tracts["06019000101"].percentile);
 * // Prints: hpi-score 0.35
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { HPIField, HPIValues } from "./types.ts";

/**
 * Fetches one field's value for every census tract.
 *
 * @param field The field's id, such as `"hpi-score"`.
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The field and its tracts' values, keyed by tract code.
 */
export async function getHPIValues(
  field: HPIField,
  options?: RequestOptions,
): Promise<HPIValues> {
  return await jsonCall<HPIValues>({
    url: "hpi/3.0/values",
    searchParams: { field },
    options,
  });
}
