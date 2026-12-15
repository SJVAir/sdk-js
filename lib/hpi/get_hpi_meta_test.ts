import { assertEquals, assertInstanceOf } from "@std/assert";
import { jsonResponse, stubFetch } from "../http/fetch_stub_test_utils.ts";
import meta from "./fixtures/hpi_meta.json" with { type: "json" };
import { HPI_FIELDS } from "./schemas/mod.ts";
import { getHPIMeta, HPIMeta } from "./get_hpi_meta.ts";

Deno.test("getHPIMeta fetches hpi/3.0/meta/ and wraps it", async () => {
  const stub = stubFetch(() => jsonResponse(meta));
  try {
    const result = await getHPIMeta();
    assertEquals(
      stub.calls[0].url.pathname.endsWith("/api/2.0/hpi/3.0/meta/"),
      true,
    );
    assertInstanceOf(result, HPIMeta);
    assertEquals(result.fields["hpi-pm25"].healthier, "lower");
    assertEquals(result.asIter.fields[0].id, "hpi-score");
    assertEquals(result.asIter.fields.map((f) => f.id), [...HPI_FIELDS]);
    assertEquals(result.asIter.scales.length, 43);
    assertEquals(result.outline.levels[0].key, "least-healthy");
    assertEquals(
      result.asIter.groups.map((g) => g.key),
      meta.data.groups.map((g) => g.key),
    );
  } finally {
    stub.restore();
  }
});

Deno.test("getHPIMeta rejects with the signal's reason when aborted", async () => {
  const stub = stubFetch(() => jsonResponse(meta));
  try {
    const controller = new AbortController();
    controller.abort("stop");
    const reason = await getHPIMeta({ signal: controller.signal }).then(
      () => "resolved",
      (e) => e,
    );
    assertEquals(reason, "stop");
  } finally {
    stub.restore();
  }
});
