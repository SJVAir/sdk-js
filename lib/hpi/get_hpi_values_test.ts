import { assert, assertEquals } from "@std/assert";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import score from "./fixtures/hpi_values_score.json" with { type: "json" };
import white from "./fixtures/hpi_values_white.json" with { type: "json" };
import { getHPIValues } from "./get_hpi_values.ts";

Deno.test("getHPIValues sends ?field= and returns a not-scored tract as null", async () => {
  const stub = stubFetch(() => jsonResponse(score));
  try {
    const result = await getHPIValues("hpi-score");
    const { url } = stub.calls[0];
    assert(url.pathname.endsWith("/api/2.0/hpi/3.0/values/"));
    assertEquals(url.searchParams.get("field"), "hpi-score");
    assertEquals(result.tracts["06019000200"].scored, false);
    assertEquals(result.tracts["06019000200"].value, null);
  } finally {
    stub.restore();
  }
});

Deno.test("quartile is on hpi-score's tracts and absent on hpi-white's", async () => {
  const stub = stubFetch((url) =>
    jsonResponse(url.searchParams.get("field") === "hpi-score" ? score : white)
  );
  try {
    const s = await getHPIValues("hpi-score");
    const w = await getHPIValues("hpi-white");
    assert("quartile" in s.tracts["06019000101"]);
    assertEquals(s.tracts["06019000101"].quartile, 2);
    assertEquals("quartile" in w.tracts["06019000101"], false);
  } finally {
    stub.restore();
  }
});

Deno.test("getHPIValues rejects with the signal's reason when aborted", async () => {
  const stub = stubFetch(() => jsonResponse(score));
  try {
    const controller = new AbortController();
    controller.abort("stop");
    const reason = await getHPIValues("hpi-score", {
      signal: controller.signal,
    })
      .then(() => "resolved", (e) => e);
    assertEquals(reason, "stop");
  } finally {
    stub.restore();
  }
});
