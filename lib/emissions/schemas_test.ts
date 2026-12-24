import { assertEquals } from "@std/assert";
import meta from "./fixtures/emissions_meta.json" with { type: "json" };
import recent from "./fixtures/recent_methane_sources.json" with {
  type: "json",
};
import {
  emissionsMetaSchema,
  recentMethaneSourceCollectionSchema,
  recentMethaneSourceFeatureSchema,
} from "./schemas/mod.ts";

// Both fixtures were captured from sjvair.com af2bcd12 (#377).
Deno.test("the emissions fixtures parse unchanged", () => {
  assertEquals<unknown>(emissionsMetaSchema.parse(meta.data), meta.data);
  assertEquals<unknown>(
    recentMethaneSourceCollectionSchema.parse(recent),
    recent,
  );
});

Deno.test("a source with no rates, persistence or plume image parses", () => {
  const [feature] = structuredClone(recent.features);
  const bare = {
    ...feature,
    properties: {
      ...feature.properties,
      rate: null,
      unc: null,
      persistence: null,
      plume: {
        ...feature.properties.plume,
        image_url: null,
        rate: null,
        unc: null,
      },
    },
  };
  assertEquals<unknown>(recentMethaneSourceFeatureSchema.parse(bare), bare);
});

Deno.test("a source without a plume fails, since the server never sends one", () => {
  const [feature] = structuredClone(recent.features);
  const bad = {
    ...feature,
    properties: { ...feature.properties, plume: null },
  };
  assertEquals(recentMethaneSourceFeatureSchema.safeParse(bad).success, false);
});

Deno.test("a sector group the SDK doesn't know yet parses", () => {
  const extraMeta = structuredClone(meta.data);
  extraMeta.methane.groups.push({
    key: "new-group",
    label: "New",
    color: "#000000",
    order: 5,
  });
  assertEquals(
    emissionsMetaSchema.parse(extraMeta).methane.groups[4].key,
    "new-group",
  );
  const [feature] = structuredClone(recent.features);
  feature.properties.group = "new-group";
  assertEquals(
    recentMethaneSourceFeatureSchema.parse(feature).properties.group,
    "new-group",
  );
});

Deno.test("every recent source's group is one the meta lists", () => {
  const keys = meta.data.methane.groups.map((group) => group.key);
  for (const { properties } of recent.features) {
    assertEquals(keys.includes(properties.group), true, properties.group);
  }
});
