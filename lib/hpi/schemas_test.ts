import { assert, assertEquals } from "@std/assert";
import meta from "./fixtures/hpi_meta.json" with { type: "json" };
import score from "./fixtures/hpi_values_score.json" with { type: "json" };
import white from "./fixtures/hpi_values_white.json" with { type: "json" };
import page from "./fixtures/hpi_tracts_page.json" with { type: "json" };
import tract from "./fixtures/hpi_tract.json" with { type: "json" };
import {
  HPI_FIELDS,
  hpiFieldSchema,
  hpiMetaSchema,
  hpiTractSchema,
  hpiValuesSchema,
} from "./schemas/mod.ts";

// The meta fixture is the real HPI3Meta response, captured by running the
// view from the server branch. The others are hand-built from the serializer
// and endpoint code (camp/api/v2/hpi/).
Deno.test("the fixtures parse with their schemas", () => {
  hpiMetaSchema.parse(meta.data);
  hpiValuesSchema.parse(score.data);
  hpiValuesSchema.parse(white.data);
  for (const row of page.data) hpiTractSchema.parse(row);
  hpiTractSchema.parse(tract.data);
});

Deno.test("the entry type ids are the 43, and nothing else", () => {
  assertEquals(HPI_FIELDS.length, 43);
  assertEquals(new Set(HPI_FIELDS).size, 43);
  assert(hpiFieldSchema.safeParse("hpi-score").success);
  assertEquals(hpiFieldSchema.safeParse("pm25").success, false);
  assertEquals(hpiFieldSchema.safeParse("hpi-pm-25").success, false);
});

Deno.test("the meta's fields and scales have exactly the 43 ids", () => {
  assertEquals(Object.keys(meta.data.fields), [...HPI_FIELDS]);
  assertEquals(Object.keys(meta.data.scales), [...HPI_FIELDS]);
  const extra = structuredClone(meta.data);
  // deno-lint-ignore no-explicit-any
  (extra.fields as any)["hpi-bogus"] = extra.fields["hpi-score"];
  assertEquals(hpiMetaSchema.safeParse(extra).success, false);
  const missing = structuredClone(meta.data);
  // deno-lint-ignore no-explicit-any
  delete (missing.scales as any)["hpi-white"];
  assertEquals(hpiMetaSchema.safeParse(missing).success, false);
});

Deno.test("a bad value fails the values schema", () => {
  const bad = structuredClone(score.data);
  // deno-lint-ignore no-explicit-any
  (bad.tracts["06019000101"] as any).value = "x";
  assertEquals(hpiValuesSchema.safeParse(bad).success, false);
  assertEquals(
    hpiValuesSchema.safeParse({ ...score.data, field: "pm25" }).success,
    false,
  );
});

Deno.test("hpi-score values carry quartile and least_healthy; other fields don't", () => {
  const s = hpiValuesSchema.parse(score.data);
  assertEquals(s.tracts["06019000101"].quartile, 2);
  assertEquals(s.tracts["06019000200"].scored, false);
  assertEquals(s.tracts["06019000200"].quartile, null);
  const w = hpiValuesSchema.parse(white.data);
  assertEquals("quartile" in w.tracts["06019000101"], false);
  assertEquals(w.tracts["06019000101"].percentile, null);
});

Deno.test("a not-scored tract with null numbers parses; a required key missing fails", () => {
  assertEquals(page.data[1].hpi, null);
  const broken = structuredClone(tract.data) as Record<string, unknown>;
  delete broken.name;
  assertEquals(hpiTractSchema.safeParse(broken).success, false);
  assertEquals(
    hpiTractSchema.safeParse({ ...tract.data, population: "x" }).success,
    false,
  );
});
