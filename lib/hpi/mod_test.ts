import { setOrigin } from "$http";
import { getSimpleValidationTest, isUnavailable } from "$testing";
import { getHPIMeta } from "./get_hpi_meta.ts";
import { getHPITract } from "./get_hpi_tract.ts";
import { getHPITracts } from "./get_hpi_tracts.ts";
import { getHPIValues } from "./get_hpi_values.ts";
import {
  hpiMetaSchema,
  hpiTractSchema,
  hpiValuesSchema,
} from "./schemas/mod.ts";

const validateMeta = getSimpleValidationTest(hpiMetaSchema);
const validateValues = getSimpleValidationTest(hpiValuesSchema);
const validateTract = getSimpleValidationTest(hpiTractSchema);

Deno.test({
  name: "Module: HPI (live)",
  permissions: { net: true, env: true },
  async fn(t) {
    if (!Deno.env.has("TEST_REMOTE")) setOrigin("http://127.0.0.1:8000");
    const skip = (what: string) =>
      console.warn(`No HPI ${what} on this server. Skipping validation.`);

    let tracts: Awaited<ReturnType<typeof getHPITracts>> = [];
    const live = async (fn: () => Promise<void>) => {
      try {
        await fn();
      } catch (error) {
        if (!isUnavailable(error)) throw error;
        console.warn("hpi/3.0/ unavailable on this server; skipping.");
      }
    };

    await t.step("GET hpi/3.0/meta", () =>
      live(async () => {
        validateMeta(await getHPIMeta());
      }));
    await t.step("GET hpi/3.0/values", () =>
      live(async () => {
        const values = await getHPIValues("hpi-score");
        if (Object.keys(values.tracts).length === 0) return skip("values");
        validateValues(values);
      }));
    await t.step("GET hpi/3.0/", () =>
      live(async () => {
        tracts = await getHPITracts();
        if (tracts.length === 0) return skip("tracts");
        validateTract(tracts);
      }));
    await t.step("GET hpi/3.0/<tract>", () =>
      live(async () => {
        const [first] = tracts;
        if (!first) return skip("tracts");
        validateTract(await getHPITract(first.tract));
      }));
  },
});
