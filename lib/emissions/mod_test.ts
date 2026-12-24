import { setOrigin } from "$http";
import { getSimpleValidationTest, isUnavailable } from "$testing";
import { getEmissionsMeta } from "./get_emissions_meta.ts";
import { getRecentMethaneSources } from "./get_recent_methane_sources.ts";
import {
  emissionsMetaSchema,
  recentMethaneSourceCollectionSchema,
} from "./schemas/mod.ts";

const validateMeta = getSimpleValidationTest(emissionsMetaSchema);
const validateRecent = getSimpleValidationTest(
  recentMethaneSourceCollectionSchema,
);

Deno.test({
  name: "Module: Emissions (live)",
  permissions: { net: true, env: true },
  async fn(t) {
    if (!Deno.env.has("TEST_REMOTE")) setOrigin("http://127.0.0.1:8000");

    const live = async (fn: () => Promise<void>) => {
      try {
        await fn();
      } catch (error) {
        if (!isUnavailable(error)) throw error;
        console.warn("Unavailable on this server, or no import yet; skipping.");
      }
    };

    await t.step(
      "GET emissions/meta",
      () => live(async () => validateMeta(await getEmissionsMeta())),
    );
    await t.step("GET emissions/methane/recent", () =>
      live(async () => {
        const recent = await getRecentMethaneSources();
        if (recent.features.length === 0) {
          console.warn("No recent methane sources on this server.");
        }
        validateRecent(recent);
      }));
    await t.step(
      "GET emissions/methane/recent by point and sector",
      () =>
        live(async () => {
          const [first] = (await getRecentMethaneSources()).features;
          if (!first) return;
          const [lng, lat] = first.geometry.coordinates;
          const { group } = first.properties;
          const near = await getRecentMethaneSources({
            lat,
            lng,
            radius: 1,
            buffer: 1,
            sector: [group],
          });
          validateRecent(near);
          if (!near.features.some((feature) => feature.id === first.id)) {
            throw new Error(`${first.id} isn't within a mile of itself`);
          }
          const other = await getRecentMethaneSources({
            sector: group === "waste" ? "oil-gas" : "waste",
          });
          if (other.features.some((feature) => feature.id === first.id)) {
            throw new Error(`${first.id} came back for another sector`);
          }
        }),
    );
  },
});
