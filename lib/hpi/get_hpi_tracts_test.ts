import { assertEquals } from "@std/assert";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import page from "./fixtures/hpi_tracts_page.json" with { type: "json" };
import tract from "./fixtures/hpi_tract.json" with { type: "json" };
import { getHPITracts } from "./get_hpi_tracts.ts";
import { getHPITract } from "./get_hpi_tract.ts";

Deno.test("getHPITracts sends the query as strings", async () => {
  const stub = stubFetch(() => jsonResponse(page));
  try {
    await getHPITracts({
      region_id: "abc",
      within_mode: "contained",
      hpi_p__lte: 0.25,
      least_healthy_25pct: true,
    });
    const { url } = stub.calls[0];
    assertEquals(url.pathname.endsWith("/api/2.0/hpi/3.0/"), true);
    assertEquals(Object.fromEntries(url.searchParams), {
      region_id: "abc",
      within_mode: "contained",
      hpi_p__lte: "0.25",
      least_healthy_25pct: "true",
    });
  } finally {
    stub.restore();
  }
});

Deno.test("getHPITracts omits undefined keys and sends false", async () => {
  const stub = stubFetch(() => jsonResponse(page));
  try {
    await getHPITracts({ year: undefined, least_healthy_25pct: false });
    assertEquals(Object.fromEntries(stub.calls[0].url.searchParams), {
      least_healthy_25pct: "false",
    });
  } finally {
    stub.restore();
  }
});

Deno.test("getHPITracts returns every page's rows", async () => {
  const stub = stubFetch((url) => {
    const n = Number(url.searchParams.get("page") ?? 1);
    return jsonResponse({
      ...page,
      data: [page.data[n - 1]],
      page: n,
      pages: 2,
      has_next_page: n === 1,
      has_previous_page: n === 2,
    });
  });
  try {
    const rows = await getHPITracts();
    assertEquals(rows.length, 2);
    assertEquals<unknown>(rows, page.data);
    assertEquals(stub.calls.length, 2);
  } finally {
    stub.restore();
  }
});

Deno.test("getHPITract puts year in the query only when given", async () => {
  const stub = stubFetch(() => jsonResponse(tract));
  try {
    await getHPITract("06019000100", { year: "2010" });
    const { url } = stub.calls[0];
    assertEquals(url.pathname.endsWith("/hpi/3.0/06019000100/"), true);
    assertEquals(url.search, "?year=2010");
    await getHPITract("06019000100");
    assertEquals(stub.calls[1].url.search, "");
  } finally {
    stub.restore();
  }
});

Deno.test("getHPITract encodes the code in the path", async () => {
  const stub = stubFetch(() => jsonResponse(tract));
  try {
    await getHPITract("a/b c");
    assertEquals(
      stub.calls[0].url.pathname.endsWith("/hpi/3.0/a%2Fb%20c/"),
      true,
    );
  } finally {
    stub.restore();
  }
});

Deno.test("getHPITracts and getHPITract reject with the signal's reason", async () => {
  const stub = stubFetch(() => jsonResponse(page));
  try {
    const controller = new AbortController();
    controller.abort("stop");
    const options = { signal: controller.signal };
    const a = await getHPITracts({}, options).then(() => "resolved", (e) => e);
    const b = await getHPITract("06019000100", {}, options).then(
      () => "resolved",
      (e) => e,
    );
    assertEquals([a, b], ["stop", "stop"]);
  } finally {
    stub.restore();
  }
});
