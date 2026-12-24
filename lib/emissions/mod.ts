/**
 * A collection of utilities for interacting with the SJVAir /emissions/
 * endpoints.
 *
 * @example Usage
 * ```ts
 * import {
 *   getEmissionsMeta,
 *   getRecentMethaneSources,
 * } from "@sjvair/sdk/emissions";
 *
 * const [{ methane }, sources] = await Promise.all([
 *   getEmissionsMeta(),
 *   getRecentMethaneSources(),
 * ]);
 * console.log(sources.properties.sources, methane.attribution.text);
 * // Prints: 22 Data by Carbon Mapper®
 * ```
 *
 * @module
 */
export * from "./get_emissions_meta.ts";
export * from "./get_recent_methane_sources.ts";
export * from "./methane_link_url.ts";
export * from "./types.ts";
