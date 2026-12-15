/**
 * A collection of utilities for interacting with the SJVAir /hpi/ endpoints
 * (the Healthy Places Index).
 *
 * @example Usage
 * ```ts
 * import { getHPIValues } from "@sjvair/sdk/hpi";
 *
 * const { tracts } = await getHPIValues("hpi-score");
 * console.log(tracts["06019000101"].percentile);
 * // Prints: 0.35
 * ```
 *
 * @module
 */
export * from "./get_hpi_meta.ts";
export * from "./get_hpi_values.ts";
export * from "./get_hpi_tracts.ts";
export * from "./get_hpi_tract.ts";
export * from "./types.ts";
