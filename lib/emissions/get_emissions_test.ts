import { assertEquals } from "@std/assert";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import meta from "./fixtures/emissions_meta.json" with { type: "json" };
import recent from "./fixtures/recent_methane_sources.json" with {
  type: "json",
};
import { getEmissionsMeta } from "./get_emissions_meta.ts";
import { getRecentMethaneSources } from "./get_recent_methane_sources.ts";
import type {
  MethaneGroup,
  RecentMethaneSourceCollection,
  RecentMethaneSourcesQuery,
} from "./types.ts";

async function sentQuery(
  query?: RecentMethaneSourcesQuery,
): Promise<Array<[string, string]>> {
  const stub = stubFetch(() => jsonResponse(recent));
  try {
    await getRecentMethaneSources(query);
    return [...stub.calls[0].url.searchParams];
  } finally {
    stub.restore();
  }
}

Deno.test("getEmissionsMeta fetches emissions/meta/ and unwraps data", async () => {
  const stub = stubFetch(() => jsonResponse(meta));
  try {
    assertEquals<unknown>(await getEmissionsMeta(), meta.data);
    assertEquals(
      stub.calls[0].url.pathname.endsWith("/api/2.0/emissions/meta/"),
      true,
    );
  } finally {
    stub.restore();
  }
});

Deno.test("getRecentMethaneSources returns the bare collection", async () => {
  const stub = stubFetch(() => jsonResponse(recent));
  try {
    assertEquals<unknown>(await getRecentMethaneSources(), recent);
    const { url } = stub.calls[0];
    assertEquals(
      url.pathname.endsWith("/api/2.0/emissions/methane/recent/"),
      true,
    );
    assertEquals(url.search, "");
  } finally {
    stub.restore();
  }
});

Deno.test("getRecentMethaneSources sends a region with its buffer", async () => {
  assertEquals(await sentQuery({ region: "abc", buffer: 3 }), [
    ["region", "abc"],
    ["buffer", "3"],
  ]);
});

Deno.test("getRecentMethaneSources sends a point, zero included", async () => {
  assertEquals(await sentQuery({ lat: 36.5, lng: 0, radius: 5 }), [
    ["lat", "36.5"],
    ["lng", "0"],
    ["radius", "5"],
  ]);
});

Deno.test("getRecentMethaneSources sends one sector, or repeats several", async () => {
  assertEquals(await sentQuery({ sector: "waste" }), [["sector", "waste"]]);
  assertEquals(await sentQuery({ sector: ["waste", "oil-gas"] }), [
    ["sector", "waste"],
    ["sector", "oil-gas"],
  ]);
});

Deno.test("getRecentMethaneSources leaves out undefined and an empty list", async () => {
  assertEquals(
    await sentQuery({ region: "abc", buffer: undefined, sector: [] }),
    [["region", "abc"]],
  );
});

Deno.test("getRecentMethaneSources' type takes one area, and a buffer only with it", () => {
  const check = (_query: RecentMethaneSourcesQuery) => {};
  // @ts-expect-error a region and a point can't be combined
  check({ region: "abc", lat: 1, lng: 2 });
  // @ts-expect-error a point needs both coordinates
  check({ lat: 1 });
  // @ts-expect-error the server ignores a buffer without an area
  check({ buffer: 3 });
  // @ts-expect-error the server takes 1, 3 or 5 miles
  check({ lat: 1, lng: 2, radius: 2 });
});

Deno.test("a query can be built from an optional region", async () => {
  const build = (region?: string, sector?: MethaneGroup) =>
    sentQuery({ region, sector });
  assertEquals(await build(), []);
  assertEquals(await build("abc", "waste"), [
    ["region", "abc"],
    ["sector", "waste"],
  ]);
});

Deno.test("a source's types fit a GeoJSON point and a map's image box", () => {
  const [source] = (recent as RecentMethaneSourceCollection).features;
  const geometry: { type: "Point"; coordinates: [number, number] } =
    source.geometry;
  const bbox: [number, number, number, number] = source.properties.plume.bbox;
  assertEquals(geometry.coordinates, [-121.18782, 37.87879]);
  assertEquals(bbox, [-121.20599, 37.86013, -121.16669, 37.89115]);
});
