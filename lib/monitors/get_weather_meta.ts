/**
 * A utility function for fetching the weather scales and notes from the SJVAir
 * API.
 *
 * @example Usage
 * ```ts
 * import { getWeatherMeta } from "@sjvair/sdk/monitors/get_weather_meta";
 *
 * const { scales, notes } = await getWeatherMeta();
 * console.log(Object.keys(scales));
 * // Prints: [ "temperature", "humidity", "dewpoint", "windspeed", "precipitation" ]
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { WeatherMeta } from "./types.ts";

/**
 * Fetches the colour scales weather readings are rated on, and the notes that
 * go with them.
 *
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The `scales`, keyed by entry-type id (wind direction has no scale),
 * and the `notes`, keyed by note key.
 */
export async function getWeatherMeta(
  options?: RequestOptions,
): Promise<WeatherMeta> {
  return await jsonCall<WeatherMeta>({ url: "monitors/weather/meta", options });
}
