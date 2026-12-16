import { assertEquals } from "@std/assert";
import catalogFixture from "./fixtures/dataset_catalog.json" with {
  type: "json",
};
import {
  datasetCatalogSchema,
  datasetEntryDisplaySchema,
} from "./schemas/mod.ts";

// The catalog fixture is the real reply of sjvair.com main with #373 merged.
const catalog = datasetCatalogSchema.parse(catalogFixture.data);
const entry = (dataset: string, id: string) =>
  catalog.datasets.find((d) => d.id === dataset)?.entry_types.find((e) =>
    e.id === id
  );

Deno.test("display.format: percent, number or currency on HPI, null elsewhere", () => {
  assertEquals(entry("hpi", "hpi-above-poverty")?.display.format, "percent");
  assertEquals(entry("hpi", "hpi-above-poverty")?.units, "%");
  assertEquals(entry("hpi", "hpi-score")?.display.format, "number");
  assertEquals(
    entry("hpi", "hpi-per-capita-income")?.display.format,
    "currency",
  );
  assertEquals(entry("air-quality", "pm25")?.display.format, null);
  for (const dataset of catalog.datasets) {
    for (const e of dataset.entry_types) {
      if (dataset.id !== "hpi") assertEquals(e.display.format, null, e.id);
      else assertEquals(e.display.format === null, false, e.id);
    }
  }
});

Deno.test("display.format is required", () => {
  const without = { precision: 1, chart: "line", y_min: 0 };
  assertEquals(datasetEntryDisplaySchema.safeParse(without).success, false);
  assertEquals(
    datasetEntryDisplaySchema.safeParse({ ...without, format: null }).success,
    true,
  );
});

Deno.test("an unknown display.format fails", () => {
  const bad = { precision: 1, chart: "line", y_min: 0, format: "ratio" };
  assertEquals(datasetEntryDisplaySchema.safeParse(bad).success, false);
});
