import { assertEquals } from "@std/assert";
import { setOrigin } from "$http";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import {
  getMonitors,
  type MonitorsAtOptions,
  type MonitorsCurrentOptions,
} from "./get_monitors.ts";

setOrigin("http://127.0.0.1:8000");

Deno.test("getMonitors with dataset calls current/ with ?dataset=", async () => {
  const stub = stubFetch(() => jsonResponse({ data: [] }));
  try {
    await getMonitors("temperature", { dataset: "weather" });
    const url = stub.calls[0].url;
    assertEquals(url.pathname, "/api/2.0/monitors/temperature/current/");
    assertEquals(url.searchParams.get("dataset"), "weather");
    assertEquals(url.searchParams.has("timestamp"), false);
  } finally {
    stub.restore();
  }
});

Deno.test("getMonitors without options sends no query string", async () => {
  const stub = stubFetch(() => jsonResponse({ data: [] }));
  try {
    await getMonitors("pm25");
    await getMonitors("pm25", {});
    await getMonitors("pm25", { dataset: undefined });
    assertEquals(stub.calls.length, 3);
    for (const { url } of stub.calls) {
      assertEquals(url.pathname, "/api/2.0/monitors/pm25/current/");
      assertEquals(url.search, "");
    }
  } finally {
    stub.restore();
  }
});

Deno.test("getMonitors blank dataset sends nothing", async () => {
  const stub = stubFetch(() => jsonResponse({ data: [] }));
  try {
    await getMonitors("pm25", { dataset: "" });
    const url = stub.calls[0].url;
    assertEquals(url.searchParams.has("dataset"), false);
    assertEquals(url.pathname.endsWith("/current/"), true);
  } finally {
    stub.restore();
  }
});

Deno.test("getMonitors with an unproduced entry type resolves empty", async () => {
  const stub = stubFetch(() => jsonResponse({ data: [] }));
  try {
    assertEquals(await getMonitors("pm25", { dataset: "weather" }), []);
  } finally {
    stub.restore();
  }
});

Deno.test("getMonitors at/ is unchanged", async () => {
  const stub = stubFetch(() => jsonResponse({ data: [] }));
  try {
    await getMonitors("pm25", {
      timestamp: "2026-10-22T07:00:00.000Z",
      region: ["a", "b"],
      bbox: [1, 2, 3, 4],
    });
    const url = stub.calls[0].url;
    assertEquals(url.pathname, "/api/2.0/monitors/pm25/at/");
    assertEquals(url.searchParams.getAll("region"), ["a", "b"]);
    assertEquals(url.searchParams.get("bbox"), "1,2,3,4");
    assertEquals(url.searchParams.has("dataset"), false);
  } finally {
    stub.restore();
  }
});

Deno.test("getMonitors option forms don't combine", () => {
  // Type-level only: never called.
  const _check = (either: MonitorsAtOptions | MonitorsCurrentOptions) => {
    getMonitors("pm25", either);
    // @ts-expect-error: at/ takes no dataset
    getMonitors("pm25", { timestamp: "2026-01-01", dataset: "weather" });
    // @ts-expect-error: current/ takes no region
    getMonitors("pm25", { dataset: "weather", region: "r" });
    // @ts-expect-error: current/ takes no bbox
    getMonitors("pm25", { dataset: "weather", bbox: [0, 0, 1, 1] });
  };
});
