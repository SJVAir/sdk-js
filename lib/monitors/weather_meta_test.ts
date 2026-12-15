import { assertEquals } from "@std/assert";
import { setOrigin } from "$http";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import { scaleSchema } from "../meta/schemas/mod.ts";
import fixture from "./fixtures/weather_meta.json" with { type: "json" };
import { getWeatherMeta } from "./get_weather_meta.ts";
import { weatherMetaSchema } from "./schemas/mod.ts";
import type { WeatherMeta } from "./types.ts";

setOrigin("http://127.0.0.1:8000");

// JSON imports widen string literals, so state the shape the schema will check.
const data = fixture.data as unknown as WeatherMeta;

Deno.test("Module: Weather Meta", async (t) => {
  await t.step("fixture matches the schema", () => {
    weatherMetaSchema.parse(data);
    for (const scale of Object.values(data.scales)) scaleSchema.parse(scale);
    assertEquals(Object.keys(data.scales), [
      "temperature",
      "humidity",
      "dewpoint",
      "windspeed",
      "precipitation",
    ]);
    const freezing = data.scales.temperature.levels[0];
    assertEquals(freezing.key, "freezing");
    assertEquals(freezing.min, null);
    assertEquals(freezing.max, 32);
    assertEquals(data.notes.siting.applies_to, [
      "temperature",
      "humidity",
      "dewpoint",
    ]);
  });

  await t.step("calls monitors/weather/meta and unwraps the data", async () => {
    const stub = stubFetch(() => jsonResponse(fixture));
    try {
      const meta = await getWeatherMeta();
      assertEquals(
        stub.calls[0].url.pathname,
        "/api/2.0/monitors/weather/meta/",
      );
      assertEquals(Object.keys(meta.scales), Object.keys(fixture.data.scales));
    } finally {
      stub.restore();
    }
  });

  await t.step("rejects a response without notes", () => {
    assertEquals(
      weatherMetaSchema.safeParse({ scales: data.scales }).success,
      false,
    );
  });
});
