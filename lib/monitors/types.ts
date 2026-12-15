/**
 * Types for the Monitor and Monitor Entry data structures.
 * @module
 */
import type { infer as zinfer } from "zod";
import type {
  monitorAlertCurrentRecordSchema,
  monitorAlertCurrentSchema,
  monitorAlertStatusSchema,
  monitorClosestSchema,
  monitorDataSchema,
  monitorDataVendorSchema,
  monitorDetailsSchema,
  monitorDewPointEntrySchema,
  monitorEntriesArchiveSchema,
  monitorEntryAlertsMetaSchema,
  monitorEntryMetaSchema,
  monitorEntrySchema,
  monitorEntryTypeSchema,
  monitorGradeSchema,
  monitorGroupSchema,
  monitorHealthSchema,
  monitorLatestSchema,
  monitorParticulatesEntrySchema,
  monitorPressureEntrySchema,
  monitorSoilTemperatureEntrySchema,
  monitorSummarySchema,
  monitorTemperatureEntrySchema,
  monitorTypeSchema,
  monitorWithSummariesSchema,
  schoolActivitySchema,
  schoolGuidelinesSchema,
  sjvairEntryMetaSchema,
  sjvairMonitorDeviceMetaSchema,
  sjvairMonitorEntryMetaSchema,
  sjvairMonitorsMetaSchema,
  weatherMetaSchema,
  weatherNoteSchema,
  weatherStationSchema,
  weatherStationsForPlaceSchema,
} from "./schemas/mod.ts";

export type MonitorEntriesArchive = zinfer<typeof monitorEntriesArchiveSchema>;

/** A Monitor object returned from the SJVAir API */
export type MonitorData = zinfer<typeof monitorDataSchema>;

/**
 * The specific type of a monitor.
 */
export type MonitorType = zinfer<typeof monitorTypeSchema>;

/**
 * A monitor type id, as an option takes it. The known ids are suggested, but
 * any string is accepted: the `monitors/meta/` `type` values and the catalog's
 * `monitor_types` pass as they are, and a type the server adds later works
 * without an SDK release.
 */
// deno-lint-ignore ban-types
export type MonitorTypeId = MonitorType | (string & {});

/** A data source or provider */
export type MonitorDataVendor = zinfer<typeof monitorDataVendorSchema>;

/** The data structure for a monitor's health report */
export type MonitorHealth = zinfer<typeof monitorHealthSchema>;

/** The Type of Entry for a given monitor */
export type MonitorEntryType = zinfer<typeof monitorEntryTypeSchema>;

/**
 * The regulatory grade of a monitor's measurements
 */
export type MonitorGrade = zinfer<typeof monitorGradeSchema>;

/**
 * The metadata found on all monitor entries
 */
export type MonitorEntryMeta = zinfer<typeof monitorEntryMetaSchema>;

/**
 * An entry type with a singular value
 */
export type MonitorEntry = zinfer<typeof monitorEntrySchema>;

/**
 * The Entry type for temperature values
 */
export type MonitorTemperatureEntry = zinfer<
  typeof monitorTemperatureEntrySchema
>;

/**
 * The Entry type for dew point values
 */
export type MonitorDewPointEntry = zinfer<typeof monitorDewPointEntrySchema>;

/**
 * The Entry type for soil temperature values
 */
export type MonitorSoilTemperatureEntry = zinfer<
  typeof monitorSoilTemperatureEntrySchema
>;

/**
 * The Entry type for pressure values
 */
export type MonitorPressureEntry = zinfer<typeof monitorPressureEntrySchema>;

/**
 * The Entry type for particulates entry lists
 */
export type MonitorParticulatesEntry = zinfer<
  typeof monitorParticulatesEntrySchema
>;

/** A utility type for defining the lookup table */
interface ExplicitMonitorEntry<T extends MonitorEntryType>
  extends Omit<MonitorEntry, "entry_type"> {
  entry_type: T;
}
/**
 * A lookup table for entry types
 */
export interface MonitorEntries {
  pm10: ExplicitMonitorEntry<"pm10">;
  pm25: ExplicitMonitorEntry<"pm25">;
  pm100: ExplicitMonitorEntry<"pm100">;
  humidity: ExplicitMonitorEntry<"humidity">;
  o3: ExplicitMonitorEntry<"o3">;
  no2: ExplicitMonitorEntry<"no2">;
  pressure: MonitorPressureEntry;
  temperature: MonitorTemperatureEntry;
  particulates: MonitorParticulatesEntry;
  dewpoint: MonitorDewPointEntry;
  soiltemperature: MonitorSoilTemperatureEntry;
  windspeed: ExplicitMonitorEntry<"windspeed">;
  winddirection: ExplicitMonitorEntry<"winddirection">;
  precipitation: ExplicitMonitorEntry<"precipitation">;
  solarradiation: ExplicitMonitorEntry<"solarradiation">;
  netradiation: ExplicitMonitorEntry<"netradiation">;
  vaporpressure: ExplicitMonitorEntry<"vaporpressure">;
  eto: ExplicitMonitorEntry<"eto">;
  etr: ExplicitMonitorEntry<"etr">;
}

/**
 * A utility type to leverage the MonitorEntries lookup table
 */
export type MonitorEntriesMap<T extends keyof MonitorEntries> =
  MonitorEntries[T];

/**
 * The monitor data structure for the latest value of a specific
 * entry type
 */
export type MonitorLatest = zinfer<typeof monitorLatestSchema>;

/**
 * The monitor data structure for the monitor with a specific
 * latest entry type
 */
export interface MonitorLatestType<T extends keyof MonitorEntries>
  extends Omit<MonitorLatest, "latest"> {
  latest: MonitorEntries[T];
}

/**
 * The monitor data structure for the closest monitor
 */
export type MonitorClosest = zinfer<typeof monitorClosestSchema>;

/**
 * The monitor data structure for the closest monitor with a
 * specific latest entry type
 */
export interface MonitorClosestType<T extends keyof MonitorEntries>
  extends Omit<MonitorClosest, "latest"> {
  latest: MonitorEntries[T];
}
/** The data structure for details on a monitor object */
export type MonitorDetails = zinfer<typeof monitorDetailsSchema>;

/** How the alert run evaluates an entry type on a monitor type */
export type MonitorEntryAlertsMeta = zinfer<
  typeof monitorEntryAlertsMetaSchema
>;

/** The metadata about the included entry types for a given monitor type  */
export type SJVAirMonitorEntryMeta = zinfer<
  typeof sjvairMonitorEntryMetaSchema
>;

/** The metadata about a given monitor type */
export type SJVAirMonitorDeviceMeta = zinfer<
  typeof sjvairMonitorDeviceMetaSchema
>;

/** One school activity and its guidance at each level */
export type SchoolActivity = zinfer<typeof schoolActivitySchema>;

/** Outdoor activity guidelines for schools, from monitors/meta */
export type SchoolGuidelines = zinfer<typeof schoolGuidelinesSchema>;

/** A group that monitor types are listed under, from monitors/meta */
export type MonitorGroup = zinfer<typeof monitorGroupSchema>;

/** The metadata about the types of monitor entries */
export type SJVAirEntryMeta = zinfer<typeof sjvairEntryMetaSchema>;

/** The metadata returned from monitors/meta */
export type SJVAirMonitorsMeta = zinfer<typeof sjvairMonitorsMetaSchema>;

/** A single aggregated summary of a monitor's entries over a period of time */
export type MonitorSummary = zinfer<typeof monitorSummarySchema>;

/** A monitor with its matching summary rows nested under `summaries` */
export type MonitorWithSummaries = zinfer<typeof monitorWithSummariesSchema>;

/** A weather station near a place: a monitor row plus `distance` and `inside` */
export type WeatherStation = zinfer<typeof weatherStationSchema>;

/** The weather stations for a place, as returned from monitors/weather/place */
export type WeatherStationsForPlace = zinfer<
  typeof weatherStationsForPlaceSchema
>;

/** The outcome of an alert evaluation: ok, insufficient, no_data or pending */
export type MonitorAlertStatus = zinfer<typeof monitorAlertStatusSchema>;

/** One entry type's current alert result for a monitor */
export type MonitorAlertCurrent = zinfer<typeof monitorAlertCurrentSchema>;

/** Current alert results keyed by entry type id */
export type MonitorAlertCurrentRecord = zinfer<
  typeof monitorAlertCurrentRecordSchema
>;

/** A note shown under the scales it `applies_to` */
export type WeatherNote = zinfer<typeof weatherNoteSchema>;

/** The metadata returned from monitors/weather/meta */
export type WeatherMeta = zinfer<typeof weatherMetaSchema>;
