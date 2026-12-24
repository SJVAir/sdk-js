/**
 * Types for the emissions data structures.
 *
 * @example Usage
 * ```ts
 * import type { RecentMethaneSourcesQuery } from "@sjvair/sdk/emissions/types";
 *
 * const query: RecentMethaneSourcesQuery = { sector: ["livestock", "waste"] };
 * ```
 *
 * @module
 */
import type { infer as zinfer } from "zod";
import type {
  emissionsMetaSchema,
  methaneAttributionSchema,
  methaneGroupInfoSchema,
  methaneGroupSchema,
  methaneLinkParamSchema,
  methaneMetaSchema,
  methanePlumeSchema,
  recentMethaneSourceCollectionSchema,
  recentMethaneSourceFeatureSchema,
  recentMethaneSourcePropertiesSchema,
} from "./schemas/mod.ts";

/** A methane sector group's key, such as `oil-gas` */
export type MethaneGroup = zinfer<typeof methaneGroupSchema>;

/** What the metadata says about one sector group */
export type MethaneGroupInfo = zinfer<typeof methaneGroupInfoSchema>;

/** The credit every rendering of the methane data must carry */
export type MethaneAttribution = zinfer<typeof methaneAttributionSchema>;

/** One query parameter an explorer link takes, and the value that fills it */
export type MethaneLinkParam = zinfer<typeof methaneLinkParamSchema>;

/** The methane part of the emissions metadata */
export type MethaneMeta = zinfer<typeof methaneMetaSchema>;

/** The explorer links `methaneLinkUrl` fills */
export type MethaneLinkKey = keyof MethaneMeta["link_params"];

/** The metadata returned from emissions/meta */
export type EmissionsMeta = zinfer<typeof emissionsMetaSchema>;

/** A source's newest plume, with its own rate */
export type MethanePlume = zinfer<typeof methanePlumeSchema>;

/** The properties of one recent methane source */
export type RecentMethaneSourceProperties = zinfer<
  typeof recentMethaneSourcePropertiesSchema
>;

/** One recent methane source, as a GeoJSON Point feature */
export type RecentMethaneSourceFeature = zinfer<
  typeof recentMethaneSourceFeatureSchema
>;

/** The recent methane sources, as returned from emissions/methane/recent */
export type RecentMethaneSourceCollection = zinfer<
  typeof recentMethaneSourceCollectionSchema
>;

/**
 * The area of a recent methane sources request: a region, a circle around a
 * point, or neither for the whole Valley
 */
export type RecentMethaneSourcesArea =
  | {
    /**
     * A region's id: a county, community (AB 617 ones included), ZIP code,
     * school district or census tract
     */
    region: string;
    /** Widens the region by this many miles */
    buffer?: 0 | 1 | 3 | 5;
    lat?: never;
    lng?: never;
    radius?: never;
  }
  | {
    /** The point's latitude */
    lat: number;
    /** The point's longitude */
    lng: number;
    /** The circle's radius in miles; the server uses 1 when left out */
    radius?: 1 | 3 | 5;
    /** Widens the circle by this many miles */
    buffer?: 0 | 1 | 3 | 5;
    region?: never;
  }
  | {
    /** A region's id, or undefined for the whole Valley */
    region?: string;
    lat?: never;
    lng?: never;
    radius?: never;
    /** Needs a region that is set, or a point: the server ignores it alone */
    buffer?: never;
  };

/** The filters for the recent methane sources */
export type RecentMethaneSourcesQuery = RecentMethaneSourcesArea & {
  /**
   * Only sources in this sector group, or any of these. An empty list doesn't
   * filter.
   */
  sector?: MethaneGroup | ReadonlyArray<MethaneGroup>;
};
