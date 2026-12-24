import * as z from "zod";
import { openEnum, type OpenEnumSchema } from "../../schema.ts";

/** A methane sector group's key: a known one, or any newer one */
export type MethaneGroupSchema = OpenEnumSchema<
  readonly ["oil-gas", "livestock", "waste", "other"]
>;

export const methaneGroupSchema: MethaneGroupSchema = openEnum(
  ["oil-gas", "livestock", "waste", "other"] as const,
);

export interface MethaneGroupInfoSchema extends
  z.ZodObject<{
    /** The group's key, as a source's `group` and the `sector` filter use it */
    key: MethaneGroupSchema;
    /** The group's name, e.g. "Oil & gas" */
    label: z.ZodString;
    /** The color its sources are drawn in (hex) */
    color: z.ZodString;
    /** Its place in the display order, from 1 */
    order: z.ZodNumber;
  }> {}

export const methaneGroupInfoSchema: MethaneGroupInfoSchema = z.object({
  key: methaneGroupSchema,
  label: z.string(),
  color: z.string(),
  order: z.number(),
});

export interface MethaneAttributionSchema extends
  z.ZodObject<{
    /** The credit to show, e.g. "Data by Carbon Mapper®" */
    text: z.ZodString;
    /** Carbon Mapper's site */
    url: z.ZodString;
    /** The license, in words */
    license: z.ZodString;
    /** The license's terms */
    license_url: z.ZodString;
  }> {}

export const methaneAttributionSchema: MethaneAttributionSchema = z.object({
  text: z.string(),
  url: z.string(),
  license: z.string(),
  license_url: z.string(),
});

/** The value that fills a link's query parameter: a known source, or any newer one */
export type MethaneLinkSourceSchema = OpenEnumSchema<
  readonly ["lat", "lng", "group"]
>;

export const methaneLinkSourceSchema: MethaneLinkSourceSchema = openEnum(
  ["lat", "lng", "group"] as const,
);

export interface MethaneLinkParamSchema extends
  z.ZodObject<{
    /** The query parameter the explorer page takes, e.g. `sector` */
    param: z.ZodString;
    /** The value that fills it, e.g. `group` */
    from: MethaneLinkSourceSchema;
  }> {}

export const methaneLinkParamSchema: MethaneLinkParamSchema = z.object({
  param: z.string(),
  from: methaneLinkSourceSchema,
});

export interface MethaneMetaSchema extends
  z.ZodObject<{
    /** The sector groups, in display order */
    groups: z.ZodArray<MethaneGroupInfoSchema>;
    /** The credit every rendering of the data must carry (Carbon Mapper's terms) */
    attribution: MethaneAttributionSchema;
    /** The window `getRecentMethaneSources` covers */
    recent: z.ZodObject<{
      /** Its length in months */
      months: z.ZodNumber;
      /** The window in words, e.g. "Plumes seen in the last 12 months" */
      label: z.ZodString;
    }>;
    /**
     * The Facility Emissions explorer's methane pages, as absolute URLs. Fill
     * them with `methaneLinkUrl`. The pages ask a signed-out visitor to sign in.
     */
    links: z.ZodObject<{
      /** The sources within a mile of a point, with every plume of each */
      source_area: z.ZodString;
      /** The whole Valley's sources */
      methane_page: z.ZodString;
    }>;
    /**
     * For each link in `links`, the query parameters its page takes, in order,
     * and the value that fills each one
     */
    link_params: z.ZodObject<{
      source_area: z.ZodArray<MethaneLinkParamSchema>;
      methane_page: z.ZodArray<MethaneLinkParamSchema>;
    }>;
  }> {}

export const methaneMetaSchema: MethaneMetaSchema = z.object({
  groups: z.array(methaneGroupInfoSchema),
  attribution: methaneAttributionSchema,
  recent: z.object({ months: z.number(), label: z.string() }),
  links: z.object({ source_area: z.string(), methane_page: z.string() }),
  link_params: z.object({
    source_area: z.array(methaneLinkParamSchema),
    methane_page: z.array(methaneLinkParamSchema),
  }),
});

export interface EmissionsMetaSchema extends
  z.ZodObject<{
    /** What a client needs to draw Carbon Mapper's methane sources */
    methane: MethaneMetaSchema;
  }> {}

/** The metadata returned from emissions/meta. Keys are permanent; labels may change. */
export const emissionsMetaSchema: EmissionsMetaSchema = z.object({
  methane: methaneMetaSchema,
});
