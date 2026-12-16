import * as z from "zod";
import { scaleSchema } from "../../meta/schemas/mod.ts";

/**
 * The 43 Healthy Places Index entry type ids, in the server's order: the
 * overall score and life expectancy, the 8 policy action areas, their 23
 * indicators and the 10 context fields
 */
export const HPI_FIELDS: readonly [
  "hpi-score",
  "hpi-life-expectancy",
  "hpi-economic",
  "hpi-education",
  "hpi-social",
  "hpi-transportation",
  "hpi-housing",
  "hpi-healthcare-access",
  "hpi-clean-environment",
  "hpi-neighborhood",
  "hpi-above-poverty",
  "hpi-employed",
  "hpi-per-capita-income",
  "hpi-bachelors-education",
  "hpi-high-school-enrollment",
  "hpi-preschool-enrollment",
  "hpi-voting",
  "hpi-census-response",
  "hpi-automobile-access",
  "hpi-active-commuting",
  "hpi-homeownership",
  "hpi-housing-habitability",
  "hpi-uncrowded-housing",
  "hpi-homeowner-cost-burden",
  "hpi-renter-cost-burden",
  "hpi-insured-adults",
  "hpi-pm25",
  "hpi-ozone",
  "hpi-diesel-pm",
  "hpi-drinking-water",
  "hpi-park-access",
  "hpi-tree-canopy",
  "hpi-retail-density",
  "hpi-population",
  "hpi-group-quarters",
  "hpi-hispanic-latino",
  "hpi-white",
  "hpi-black",
  "hpi-asian",
  "hpi-multiracial",
  "hpi-american-indian",
  "hpi-pacific-islander",
  "hpi-other-race",
] = [
  "hpi-score",
  "hpi-life-expectancy",
  "hpi-economic",
  "hpi-education",
  "hpi-social",
  "hpi-transportation",
  "hpi-housing",
  "hpi-healthcare-access",
  "hpi-clean-environment",
  "hpi-neighborhood",
  "hpi-above-poverty",
  "hpi-employed",
  "hpi-per-capita-income",
  "hpi-bachelors-education",
  "hpi-high-school-enrollment",
  "hpi-preschool-enrollment",
  "hpi-voting",
  "hpi-census-response",
  "hpi-automobile-access",
  "hpi-active-commuting",
  "hpi-homeownership",
  "hpi-housing-habitability",
  "hpi-uncrowded-housing",
  "hpi-homeowner-cost-burden",
  "hpi-renter-cost-burden",
  "hpi-insured-adults",
  "hpi-pm25",
  "hpi-ozone",
  "hpi-diesel-pm",
  "hpi-drinking-water",
  "hpi-park-access",
  "hpi-tree-canopy",
  "hpi-retail-density",
  "hpi-population",
  "hpi-group-quarters",
  "hpi-hispanic-latino",
  "hpi-white",
  "hpi-black",
  "hpi-asian",
  "hpi-multiracial",
  "hpi-american-indian",
  "hpi-pacific-islander",
  "hpi-other-race",
] as const;

/** The name of a Healthy Places Index entry type id schema */
export type HPIFieldSchema = z.ZodEnum<{ [K in typeof HPI_FIELDS[number]]: K }>;
/** An entry type id such as `hpi-score`; anything else fails */
export const hpiFieldSchema: HPIFieldSchema = z.enum(HPI_FIELDS);

interface HPIFieldInfoSchema extends
  z.ZodObject<{
    /**
     * The key of this field's value in an `HPITract`; its percentile is
     * `<column>_p` when `percentile` is true. A plain string, not
     * `keyof HPITract`, so a field the SDK doesn't know yet still parses
     */
    column: z.ZodString;
    /** `overall`, `policy-area`, `indicator` or `context` */
    role: z.ZodEnum<{
      overall: "overall";
      "policy-area": "policy-area";
      indicator: "indicator";
      context: "context";
    }>;
    /** The key of the group the field belongs to */
    group: z.ZodString;
    /** How to show the value: `percent` (a 0-1 share), `number` or `currency` */
    format: z.ZodEnum<{
      percent: "percent";
      number: "number";
      currency: "currency";
    }>;
    /** Decimal places to show */
    precision: z.ZodNumber;
    /** Whether the field has a percentile */
    percentile: z.ZodBoolean;
    /** Which end is healthier; `null` for context fields */
    healthier: z.ZodNullable<
      z.ZodEnum<{ higher: "higher"; lower: "lower" }>
    >;
    /** Where the data comes from */
    source: z.ZodString;
    /** A one-line description */
    summary: z.ZodString;
    /** A fuller description */
    description: z.ZodString;
    /** A page about the field on the HPI policy site, or `null` */
    link: z.ZodNullable<z.ZodString>;
  }> {}
/** What the metadata says about one Healthy Places Index field */
export const hpiFieldInfoSchema: HPIFieldInfoSchema = z.object({
  column: z.string(),
  role: z.enum(["overall", "policy-area", "indicator", "context"]),
  group: z.string(),
  format: z.enum(["percent", "number", "currency"]),
  precision: z.number(),
  percentile: z.boolean(),
  healthier: z.enum(["higher", "lower"]).nullable(),
  source: z.string(),
  summary: z.string(),
  description: z.string(),
  link: z.string().nullable(),
});

interface HPIGroupSchema extends
  z.ZodObject<{
    /** The group's permanent key */
    key: z.ZodString;
    /** The group in presentation form */
    label: z.ZodString;
    /** The group's fields (a policy area's indicators) */
    entry_types: z.ZodArray<z.ZodString>;
    /** A policy area's own field; absent on other groups */
    entry_type: z.ZodOptional<z.ZodString>;
    /** A policy area's share of the HPI score (0-1); absent on other groups */
    weight: z.ZodOptional<z.ZodNumber>;
  }> {}
/** A group of Healthy Places Index fields */
export const hpiGroupSchema: HPIGroupSchema = z.object({
  key: z.string(),
  label: z.string(),
  entry_types: z.array(z.string()),
  entry_type: z.string().optional(),
  weight: z.number().optional(),
});

interface HPIMetaSchema extends
  z.ZodObject<{
    /** The HPI version, `"3.0"` */
    version: z.ZodString;
    /** The years the data covers */
    vintage: z.ZodObject<{
      data_years: z.ZodString;
      published: z.ZodNumber;
      tract_year: z.ZodNumber;
    }>;
    /** Credit and license for the data */
    attribution: z.ZodObject<{
      credit: z.ZodString;
      citation: z.ZodString;
      copyright: z.ZodString;
      license: z.ZodString;
      url: z.ZodString;
      logo: z.ZodNullable<z.ZodString>;
    }>;
    /** The overall fields, the policy areas and the context fields */
    groups: z.ZodArray<HPIGroupSchema>;
    /** Every field, by id; a field the SDK doesn't know yet still parses */
    fields: z.ZodRecord<z.ZodString, HPIFieldInfoSchema>;
    /** Texts to show beside values */
    texts: z.ZodObject<{
      /** The overall score's percentile sentence, with a `{percent}` placeholder */
      percentile: z.ZodString;
      /** A single field's percentile sentence, with a `{percent}` placeholder */
      field_percentile: z.ZodString;
      quartile: z.ZodObject<{
        "1": z.ZodString;
        "2": z.ZodString;
        "3": z.ZodString;
        "4": z.ZodString;
      }>;
      not_scored: z.ZodString;
      not_covered: z.ZodString;
      no_value: z.ZodString;
      estimates: z.ZodString;
      /** The label for a tract with no HPI score */
      no_score_label: z.ZodString;
    }>;
    /** The scale for each field, by id */
    scales: z.ZodRecord<z.ZodString, typeof scaleSchema>;
    /** The one-level scale that outlines the least healthy 25% of tracts */
    outline: typeof scaleSchema;
  }> {}
/** The metadata returned from hpi/3.0/meta */
export const hpiMetaSchema: HPIMetaSchema = z.object({
  version: z.string(),
  vintage: z.object({
    data_years: z.string(),
    published: z.number(),
    tract_year: z.number(),
  }),
  attribution: z.object({
    credit: z.string(),
    citation: z.string(),
    copyright: z.string(),
    license: z.string(),
    url: z.string(),
    logo: z.string().nullable(),
  }),
  groups: z.array(hpiGroupSchema),
  fields: z.record(z.string(), hpiFieldInfoSchema),
  texts: z.object({
    percentile: z.string(),
    field_percentile: z.string(),
    quartile: z.object({
      "1": z.string(),
      "2": z.string(),
      "3": z.string(),
      "4": z.string(),
    }),
    not_scored: z.string(),
    not_covered: z.string(),
    no_value: z.string(),
    estimates: z.string(),
    no_score_label: z.string(),
  }),
  scales: z.record(z.string(), scaleSchema),
  outline: scaleSchema,
});

interface HPITractValueSchema extends
  z.ZodObject<{
    /** The tract's display name, such as `Census Tract 1.01, Fresno County` */
    name: z.ZodString;
    /** The value, as published; `null` when HPI has none */
    value: z.ZodNullable<z.ZodNumber>;
    /** A 0-1 percentile (higher is healthier); `null` when the field has none or HPI has no value */
    percentile: z.ZodNullable<z.ZodNumber>;
    /** Whether HPI scores the tract */
    scored: z.ZodBoolean;
    /** On `hpi-score` only: 1 (least healthy) to 4; `null` when not scored */
    quartile: z.ZodOptional<
      z.ZodNullable<
        z.ZodUnion<
          readonly [
            z.ZodLiteral<1>,
            z.ZodLiteral<2>,
            z.ZodLiteral<3>,
            z.ZodLiteral<4>,
          ]
        >
      >
    >;
    /** On `hpi-score` only: whether the tract is in the least healthy 25% */
    least_healthy: z.ZodOptional<z.ZodNullable<z.ZodBoolean>>;
  }> {}
/** One tract's value for one Healthy Places Index field */
export const hpiTractValueSchema: HPITractValueSchema = z.object({
  name: z.string(),
  value: z.number().nullable(),
  percentile: z.number().nullable(),
  scored: z.boolean(),
  quartile: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
    .nullable().optional(),
  least_healthy: z.boolean().nullable().optional(),
});

interface HPIValuesSchema extends
  z.ZodObject<{
    /** The field the values are for */
    field: z.ZodString;
    /** Every 2020 census tract, by tract code */
    tracts: z.ZodRecord<z.ZodString, HPITractValueSchema>;
  }> {}
/** One field for every tract, as returned from hpi/3.0/values */
export const hpiValuesSchema: HPIValuesSchema = z.object({
  field: z.string(),
  tracts: z.record(z.string(), hpiTractValueSchema),
});
