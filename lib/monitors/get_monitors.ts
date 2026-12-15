/**
 * A utility function for fetching monitors with a "latest" entry from the SJVAir API,
 * either as of now or as of a historical point in time.
 *
 * @example Usage
 * ```ts
 * import { getMonitors } from "@sjvair/sdk/monitors/get_monitors";
 *
 * const current = await getMonitors("pm25");
 * console.log(current);
 * // Prints:
 * //  [
 * //    {
 * //       "id": "s7lfa-o-R--FTQHb22lmuQ",
 * //       "name": "UCM-aea0",
 * //       "type": "purpleair",
 * //       "device": "PA-II",
 * //       "is_active": true,
 * //       "is_sjvair": true,
 * //       "position": {
 * //          "type": "Point",
 * //          "coordinates": [
 * //             -121.367,
 * //             37.98531
 * //          ]
 * //       },
 * //       ... (excerpted for brevity)
 * //     },
 * //     {
 * //        "id": "KnHBj1JvQYiSiwQk62zFuA",
 * //        "name": "ucm-af3e",
 * //        "type": "purpleair",
 * //        "device": "PA-II",
 * //        "is_active": true,
 * //        "is_sjvair": true,
 * //        "position": {
 * //            "type": "Point",
 * //            "coordinates": [
 * //                -120.4623,
 * //                37.33503
 * //            ]
 * //        },
 * //        ... (excerpted for brevity)
 * //     }
 * //     ... (more monitors)
 * //   ]
 *
 * const historical = await getMonitors("pm25", { timestamp: "2024-01-01T00:00:00Z" });
 * console.log(historical);
 * // Prints an array shaped the same as above, reflecting the monitors' data as of the given timestamp
 *
 * const stations = await getMonitors("temperature", { dataset: "weather" });
 * console.log(stations);
 * // Prints CIMIS weather stations shaped as above
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { MonitorEntryType, MonitorLatestType } from "./types.ts";
import { toApiTimestamp } from "$datetime";

/**
 * A bounding box, formatted as `[west, south, east, north]`
 */
export type MonitorBoundingBox = [
  west: number,
  south: number,
  east: number,
  north: number,
];

/**
 * The configuration options for fetching monitors as of a historical point in time
 */
export interface MonitorsAtOptions {
  /** `at/` takes no dataset */
  dataset?: never;

  /** The historical point in time to fetch monitor data as of */
  timestamp: Date | number | string;

  /** Scope results to one or more region ids */
  region?: string | Array<string>;

  /** Scope results to a bounding box */
  bbox?: MonitorBoundingBox;
}

/**
 * The configuration options for fetching monitors as of now
 */
export interface MonitorsCurrentOptions {
  /**
   * Which dataset to list: `"weather"` lists CIMIS weather stations;
   * `"air-quality"` is the default. An unknown dataset rejects with a 400. A
   * blank string is treated as absent (sends no parameter), as in
   * `getMonitorsList`.
   */
  dataset?: string;

  /** Only for `at/` */
  timestamp?: never;

  /** Only for `at/` */
  region?: never;

  /** Only for `at/` */
  bbox?: never;
}

/**
 * Fetches monitors with a "latest" entry, either as of now or as of a historical point in time.
 *
 * @param entryType The type of entry to include in the "latest" field
 * @param options With a `timestamp`, fetches monitor data as of that historical point in time,
 * optionally scoped to a `region` or `bbox`. Otherwise fetches monitor data as of now, optionally
 * for one `dataset` (e.g. `"weather"`).
 * @param requestOptions Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns An array containing all monitors matching the given criteria, with a "latest" entry.
 */
export async function getMonitors<T extends MonitorEntryType>(
  entryType: T,
  options?: MonitorsAtOptions | MonitorsCurrentOptions,
  requestOptions?: RequestOptions,
): Promise<Array<MonitorLatestType<T>>> {
  if (options?.timestamp === undefined) {
    return await jsonCall<Array<MonitorLatestType<T>>>({
      url: `monitors/${entryType}/current`,
      searchParams: options?.dataset ? { dataset: options.dataset } : undefined,
      options: requestOptions,
    });
  }

  const searchParams: Record<string, string | Array<string>> = {
    timestamp: toApiTimestamp(options.timestamp),
  };

  if (options.region) {
    searchParams.region = Array.isArray(options.region)
      ? options.region
      : [options.region];
  }

  if (options.bbox) {
    searchParams.bbox = options.bbox.join(",");
  }

  return await jsonCall<Array<MonitorLatestType<T>>>({
    url: `monitors/${entryType}/at`,
    searchParams,
    options: requestOptions,
  });
}
