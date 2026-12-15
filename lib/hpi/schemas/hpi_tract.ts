import * as z from "zod";

interface HPITractSchema extends
  z.ZodObject<{
    /** The record's id */
    id: z.ZodString;
    /** The census tract code (the tract region's `external_id`) */
    tract: z.ZodString;
    /** The tract's display name, such as `Census Tract 1.01, Fresno County` */
    name: z.ZodString;
    /** The census tract boundary vintage, `"2010"` or `"2020"` */
    census_year: z.ZodString;
    /** Urban type (2010 tracts only; an empty string otherwise) */
    urban_type: z.ZodString;
    /** The HPI quartile, 1 (least healthy) to 4; `null` when not scored */
    hpi_quartile: z.ZodNullable<
      z.ZodUnion<
        readonly [
          z.ZodLiteral<1>,
          z.ZodLiteral<2>,
          z.ZodLiteral<3>,
          z.ZodLiteral<4>,
        ]
      >
    >;
    /** Whether the tract is in the least healthy 25% */
    least_healthy_25pct: z.ZodNullable<z.ZodBoolean>;
    /** The tract's population */
    population: z.ZodNullable<z.ZodNumber>;
    /** The share of residents in group quarters (0-1) */
    pct_group_quarters: z.ZodNullable<z.ZodNumber>;
    /** The `leb` value, as published */
    leb: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `leb`, higher is healthier */
    leb_p: z.ZodNullable<z.ZodNumber>;
    /** The `hpi` value, as published */
    hpi: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `hpi`, higher is healthier */
    hpi_p: z.ZodNullable<z.ZodNumber>;
    /** The `economic` value, as published */
    economic: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `economic`, higher is healthier */
    economic_p: z.ZodNullable<z.ZodNumber>;
    /** The `education` value, as published */
    education: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `education`, higher is healthier */
    education_p: z.ZodNullable<z.ZodNumber>;
    /** The `social` value, as published */
    social: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `social`, higher is healthier */
    social_p: z.ZodNullable<z.ZodNumber>;
    /** The `transportation` value, as published */
    transportation: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `transportation`, higher is healthier */
    transportation_p: z.ZodNullable<z.ZodNumber>;
    /** The `neighborhood` value, as published */
    neighborhood: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `neighborhood`, higher is healthier */
    neighborhood_p: z.ZodNullable<z.ZodNumber>;
    /** The `housing` value, as published */
    housing: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `housing`, higher is healthier */
    housing_p: z.ZodNullable<z.ZodNumber>;
    /** The `clean_enviro` value, as published */
    clean_enviro: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `clean_enviro`, higher is healthier */
    clean_enviro_p: z.ZodNullable<z.ZodNumber>;
    /** The `insurance` value, as published */
    insurance: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `insurance`, higher is healthier */
    insurance_p: z.ZodNullable<z.ZodNumber>;
    /** The `abovepoverty` value, as published */
    abovepoverty: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `abovepoverty`, higher is healthier */
    abovepoverty_p: z.ZodNullable<z.ZodNumber>;
    /** The `automobile` value, as published */
    automobile: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `automobile`, higher is healthier */
    automobile_p: z.ZodNullable<z.ZodNumber>;
    /** The `bachelorsed` value, as published */
    bachelorsed: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `bachelorsed`, higher is healthier */
    bachelorsed_p: z.ZodNullable<z.ZodNumber>;
    /** The `censusresponse` value, as published */
    censusresponse: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `censusresponse`, higher is healthier */
    censusresponse_p: z.ZodNullable<z.ZodNumber>;
    /** The `commute` value, as published */
    commute: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `commute`, higher is healthier */
    commute_p: z.ZodNullable<z.ZodNumber>;
    /** The `dieselpm` value, as published */
    dieselpm: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `dieselpm`, higher is healthier */
    dieselpm_p: z.ZodNullable<z.ZodNumber>;
    /** The `employed` value, as published */
    employed: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `employed`, higher is healthier */
    employed_p: z.ZodNullable<z.ZodNumber>;
    /** The `water_contam` value, as published */
    water_contam: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `water_contam`, higher is healthier */
    water_contam_p: z.ZodNullable<z.ZodNumber>;
    /** The `homeownership` value, as published */
    homeownership: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `homeownership`, higher is healthier */
    homeownership_p: z.ZodNullable<z.ZodNumber>;
    /** The `houserepair` value, as published */
    houserepair: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `houserepair`, higher is healthier */
    houserepair_p: z.ZodNullable<z.ZodNumber>;
    /** The `inhighschool` value, as published */
    inhighschool: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `inhighschool`, higher is healthier */
    inhighschool_p: z.ZodNullable<z.ZodNumber>;
    /** The `inpreschool` value, as published */
    inpreschool: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `inpreschool`, higher is healthier */
    inpreschool_p: z.ZodNullable<z.ZodNumber>;
    /** The `insured` value, as published */
    insured: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `insured`, higher is healthier */
    insured_p: z.ZodNullable<z.ZodNumber>;
    /** The `ownsevere` value, as published */
    ownsevere: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `ownsevere`, higher is healthier */
    ownsevere_p: z.ZodNullable<z.ZodNumber>;
    /** The `ozone` value, as published */
    ozone: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `ozone`, higher is healthier */
    ozone_p: z.ZodNullable<z.ZodNumber>;
    /** The `parkaccess` value, as published */
    parkaccess: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `parkaccess`, higher is healthier */
    parkaccess_p: z.ZodNullable<z.ZodNumber>;
    /** The `percapitaincome` value, as published */
    percapitaincome: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `percapitaincome`, higher is healthier */
    percapitaincome_p: z.ZodNullable<z.ZodNumber>;
    /** The `pm25` value, as published */
    pm25: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `pm25`, higher is healthier */
    pm25_p: z.ZodNullable<z.ZodNumber>;
    /** The `rentsevere` value, as published */
    rentsevere: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `rentsevere`, higher is healthier */
    rentsevere_p: z.ZodNullable<z.ZodNumber>;
    /** The `retail` value, as published */
    retail: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `retail`, higher is healthier */
    retail_p: z.ZodNullable<z.ZodNumber>;
    /** The `treecanopy` value, as published */
    treecanopy: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `treecanopy`, higher is healthier */
    treecanopy_p: z.ZodNullable<z.ZodNumber>;
    /** The `uncrowded` value, as published */
    uncrowded: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `uncrowded`, higher is healthier */
    uncrowded_p: z.ZodNullable<z.ZodNumber>;
    /** The `voting` value, as published */
    voting: z.ZodNullable<z.ZodNumber>;
    /** The percentile (0-1) of `voting`, higher is healthier */
    voting_p: z.ZodNullable<z.ZodNumber>;
    /** The `pop_latino_pct` value, as published */
    pop_latino_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_white_pct` value, as published */
    pop_white_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_black_pct` value, as published */
    pop_black_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_asian_pct` value, as published */
    pop_asian_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_multiple_pct` value, as published */
    pop_multiple_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_native_pct` value, as published */
    pop_native_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_pacisl_pct` value, as published */
    pop_pacisl_pct: z.ZodNullable<z.ZodNumber>;
    /** The `pop_other_pct` value, as published */
    pop_other_pct: z.ZodNullable<z.ZodNumber>;
    /** The date of the source file, `YYYY-MM-DD` */
    source_version: z.ZodNullable<z.ZodString>;
  }> {}
/** One census tract's Healthy Places Index record, as returned from hpi/3.0 */
export const hpiTractSchema: HPITractSchema = z.object({
  id: z.string(),
  tract: z.string(),
  name: z.string(),
  census_year: z.string(),
  urban_type: z.string(),
  hpi_quartile: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ])
    .nullable(),
  least_healthy_25pct: z.boolean().nullable(),
  population: z.number().nullable(),
  pct_group_quarters: z.number().nullable(),
  leb: z.number().nullable(),
  leb_p: z.number().nullable(),
  hpi: z.number().nullable(),
  hpi_p: z.number().nullable(),
  economic: z.number().nullable(),
  economic_p: z.number().nullable(),
  education: z.number().nullable(),
  education_p: z.number().nullable(),
  social: z.number().nullable(),
  social_p: z.number().nullable(),
  transportation: z.number().nullable(),
  transportation_p: z.number().nullable(),
  neighborhood: z.number().nullable(),
  neighborhood_p: z.number().nullable(),
  housing: z.number().nullable(),
  housing_p: z.number().nullable(),
  clean_enviro: z.number().nullable(),
  clean_enviro_p: z.number().nullable(),
  insurance: z.number().nullable(),
  insurance_p: z.number().nullable(),
  abovepoverty: z.number().nullable(),
  abovepoverty_p: z.number().nullable(),
  automobile: z.number().nullable(),
  automobile_p: z.number().nullable(),
  bachelorsed: z.number().nullable(),
  bachelorsed_p: z.number().nullable(),
  censusresponse: z.number().nullable(),
  censusresponse_p: z.number().nullable(),
  commute: z.number().nullable(),
  commute_p: z.number().nullable(),
  dieselpm: z.number().nullable(),
  dieselpm_p: z.number().nullable(),
  employed: z.number().nullable(),
  employed_p: z.number().nullable(),
  water_contam: z.number().nullable(),
  water_contam_p: z.number().nullable(),
  homeownership: z.number().nullable(),
  homeownership_p: z.number().nullable(),
  houserepair: z.number().nullable(),
  houserepair_p: z.number().nullable(),
  inhighschool: z.number().nullable(),
  inhighschool_p: z.number().nullable(),
  inpreschool: z.number().nullable(),
  inpreschool_p: z.number().nullable(),
  insured: z.number().nullable(),
  insured_p: z.number().nullable(),
  ownsevere: z.number().nullable(),
  ownsevere_p: z.number().nullable(),
  ozone: z.number().nullable(),
  ozone_p: z.number().nullable(),
  parkaccess: z.number().nullable(),
  parkaccess_p: z.number().nullable(),
  percapitaincome: z.number().nullable(),
  percapitaincome_p: z.number().nullable(),
  pm25: z.number().nullable(),
  pm25_p: z.number().nullable(),
  rentsevere: z.number().nullable(),
  rentsevere_p: z.number().nullable(),
  retail: z.number().nullable(),
  retail_p: z.number().nullable(),
  treecanopy: z.number().nullable(),
  treecanopy_p: z.number().nullable(),
  uncrowded: z.number().nullable(),
  uncrowded_p: z.number().nullable(),
  voting: z.number().nullable(),
  voting_p: z.number().nullable(),
  pop_latino_pct: z.number().nullable(),
  pop_white_pct: z.number().nullable(),
  pop_black_pct: z.number().nullable(),
  pop_asian_pct: z.number().nullable(),
  pop_multiple_pct: z.number().nullable(),
  pop_native_pct: z.number().nullable(),
  pop_pacisl_pct: z.number().nullable(),
  pop_other_pct: z.number().nullable(),
  source_version: z.string().nullable(),
});
