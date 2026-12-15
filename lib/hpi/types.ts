/**
 * Types for the Healthy Places Index data structures.
 * @module
 */
import type { infer as zinfer } from "zod";
import type { RegionsWithinMode } from "../regions/types.ts";
import type {
  hpiFieldInfoSchema,
  hpiFieldSchema,
  hpiGroupSchema,
  hpiMetaSchema,
  hpiTractSchema,
  hpiTractValueSchema,
  hpiValuesSchema,
} from "./schemas/mod.ts";

/** A Healthy Places Index entry type id, such as `hpi-score` */
export type HPIField = zinfer<typeof hpiFieldSchema>;

/** What the metadata says about one field */
export type HPIFieldInfo = zinfer<typeof hpiFieldInfoSchema>;

/** A group of fields in the metadata */
export type HPIGroup = zinfer<typeof hpiGroupSchema>;

/** The metadata returned from hpi/3.0/meta */
export type HPIMetaData = zinfer<typeof hpiMetaSchema>;

/** One tract's value for one field */
export type HPITractValue = zinfer<typeof hpiTractValueSchema>;

/** One field for every tract, as returned from hpi/3.0/values */
export type HPIValues = zinfer<typeof hpiValuesSchema>;

/** One census tract's Healthy Places Index record */
export type HPITract = zinfer<typeof hpiTractSchema>;

/** The filters for a list of tracts */
export interface HPITractsQuery {
  /** Which tract boundaries to list; the server defaults to `"2020"` */
  year?: "2010" | "2020";
  /** A region's id: the tracts in or touching it (see `within_mode`) */
  region_id?: string;
  /**
   * With `region_id`: `contained` keeps tracts essentially inside the region,
   * `overlaps` those with at least 1% of their area inside it
   */
  within_mode?: RegionsWithinMode;
  /** The lowest HPI score */
  hpi__gte?: number;
  /** The highest HPI score */
  hpi__lte?: number;
  /** The lowest HPI percentile (0-1) */
  hpi_p__gte?: number;
  /** The highest HPI percentile (0-1) */
  hpi_p__lte?: number;
  /** Only tracts in this HPI quartile (1 is the least healthy) */
  hpi_quartile?: 1 | 2 | 3 | 4;
  /** Only tracts in (or not in) the least healthy 25% */
  least_healthy_25pct?: boolean;
}
