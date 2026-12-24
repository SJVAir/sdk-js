import * as z from "zod";
import {
  type MethaneGroupSchema,
  methaneGroupSchema,
} from "./emissions_meta.ts";

export interface MethanePlumeSchema extends
  z.ZodObject<{
    /** The plume image's absolute URL, or null when none is stored */
    image_url: z.ZodNullable<z.ZodString>;
    /** The box the image covers, as `[west, south, east, north]` degrees */
    bbox: z.ZodTuple<
      [z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber],
      null
    >;
    /** The day the plume was seen (`YYYY-MM-DD`) */
    date: z.ZodString;
    /** This plume's own rate in kg/h, or null when not estimated */
    rate: z.ZodNullable<z.ZodNumber>;
    /** The uncertainty of `rate` in kg/h, or null */
    unc: z.ZodNullable<z.ZodNumber>;
    /** This plume's rate for display, e.g. "697 ± 144 kg/h" */
    rate_text: z.ZodString;
  }> {}

export const methanePlumeSchema: MethanePlumeSchema = z.object({
  image_url: z.nullable(z.string()),
  bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  date: z.string(),
  rate: z.nullable(z.number()),
  unc: z.nullable(z.number()),
  rate_text: z.string(),
});

export interface RecentMethaneSourcePropertiesSchema extends
  z.ZodObject<{
    /** The source's id */
    id: z.ZodString;
    /** Carbon Mapper's name for the source (a code, not a place name) */
    name: z.ZodString;
    /** The sector group's key; its label and color are in `getEmissionsMeta()` */
    group: MethaneGroupSchema;
    /** The sector's name for display; can be more specific than its group's */
    sector: z.ZodString;
    /** The source's rate in kg/h across its plumes, or null when not estimated */
    rate: z.ZodNullable<z.ZodNumber>;
    /** The uncertainty of `rate` in kg/h, or null */
    unc: z.ZodNullable<z.ZodNumber>;
    /** The source's rate for display, e.g. "1,728 ± 574 kg/h" */
    rate_text: z.ZodString;
    /** Carbon Mapper's persistence figure for the source, 0 to 1, or null */
    persistence: z.ZodNullable<z.ZodNumber>;
    /** How many dates the spot was observed on */
    obs: z.ZodNumber;
    /** How many of those dates a plume was detected on */
    det: z.ZodNumber;
    /** The county's name, e.g. "Kern County" */
    county: z.ZodString;
    /** The source's newest plume, with its own rate */
    plume: MethanePlumeSchema;
  }> {}

export const recentMethaneSourcePropertiesSchema:
  RecentMethaneSourcePropertiesSchema = z.object({
    id: z.string(),
    name: z.string(),
    group: methaneGroupSchema,
    sector: z.string(),
    rate: z.nullable(z.number()),
    unc: z.nullable(z.number()),
    rate_text: z.string(),
    persistence: z.nullable(z.number()),
    obs: z.number(),
    det: z.number(),
    county: z.string(),
    plume: methanePlumeSchema,
  });

/** A GeoJSON Point feature for one methane source */
export interface RecentMethaneSourceFeatureSchema extends
  z.ZodObject<{
    type: z.ZodLiteral<"Feature">;
    /** The source's id */
    id: z.ZodString;
    /** The source's location, as `[longitude, latitude]` */
    geometry: z.ZodObject<{
      type: z.ZodLiteral<"Point">;
      coordinates: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    }>;
    properties: RecentMethaneSourcePropertiesSchema;
  }> {}

export const recentMethaneSourceFeatureSchema:
  RecentMethaneSourceFeatureSchema = z.object({
    type: z.literal("Feature"),
    id: z.string(),
    geometry: z.object({
      type: z.literal("Point"),
      coordinates: z.tuple([z.number(), z.number()]),
    }),
    properties: recentMethaneSourcePropertiesSchema,
  });

/** The GeoJSON FeatureCollection `emissions/methane/recent/` answers with */
export interface RecentMethaneSourceCollectionSchema extends
  z.ZodObject<{
    type: z.ZodLiteral<"FeatureCollection">;
    properties: z.ZodObject<{
      /** How many sources `features` holds */
      sources: z.ZodNumber;
      /** The day the data was last imported (`YYYY-MM-DD`) */
      imported: z.ZodString;
    }>;
    features: z.ZodArray<RecentMethaneSourceFeatureSchema>;
  }> {}

export const recentMethaneSourceCollectionSchema:
  RecentMethaneSourceCollectionSchema = z.object({
    type: z.literal("FeatureCollection"),
    properties: z.object({ sources: z.number(), imported: z.string() }),
    features: z.array(recentMethaneSourceFeatureSchema),
  });
