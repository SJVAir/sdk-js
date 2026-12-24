import { assertEquals } from "@std/assert";
import metaFixture from "./fixtures/emissions_meta.json" with { type: "json" };
import { methaneLinkUrl } from "./methane_link_url.ts";
import type { EmissionsMeta, MethaneLinkKey } from "./types.ts";

const { methane } = metaFixture.data as EmissionsMeta;
const origin = "http://127.0.0.1:8000/tools/emissions";
const point = { lat: 37.87879, lng: -121.18782 };

Deno.test("methaneLinkUrl adds the point to source_area's own query", () => {
  assertEquals(
    methaneLinkUrl(methane, "source_area", point),
    `${origin}/near/methane/?radius=1&lat=37.87879&lng=-121.18782`,
  );
});

Deno.test("methaneLinkUrl adds the group as methane_page's sector", () => {
  assertEquals(
    methaneLinkUrl(methane, "methane_page", { group: "oil-gas" }),
    `${origin}/methane/?sector=oil-gas`,
  );
});

Deno.test("methaneLinkUrl leaves the page as is without a group", () => {
  for (const group of [undefined, null, ""]) {
    assertEquals(
      methaneLinkUrl(methane, "methane_page", { group }),
      `${origin}/methane/`,
    );
  }
  assertEquals(methaneLinkUrl(methane, "methane_page"), `${origin}/methane/`);
});

Deno.test("methaneLinkUrl takes only the values a link lists", () => {
  assertEquals(
    methaneLinkUrl(methane, "methane_page", { ...point, group: "waste" }),
    `${origin}/methane/?sector=waste`,
  );
});

Deno.test("methaneLinkUrl keeps a zero and encodes a value", () => {
  assertEquals(
    methaneLinkUrl(methane, "source_area", { lat: 0, lng: 0 }),
    `${origin}/near/methane/?radius=1&lat=0&lng=0`,
  );
  assertEquals(
    methaneLinkUrl(methane, "methane_page", { group: "new & odd" }),
    `${origin}/methane/?sector=new%20%26%20odd`,
  );
});

Deno.test("methaneLinkUrl's type needs a point for any link that may be source_area", () => {
  const link = "methane_page" as MethaneLinkKey;
  assertEquals(
    methaneLinkUrl(methane, link, { ...point, group: "waste" }),
    `${origin}/methane/?sector=waste`,
  );
  const typeOnly = () => {
    // @ts-expect-error source_area needs a point
    methaneLinkUrl(methane, "source_area");
    // @ts-expect-error source_area needs both coordinates
    methaneLinkUrl(methane, "source_area", { lat: 1 });
    // @ts-expect-error the link may be source_area
    methaneLinkUrl(methane, link, { group: "waste" });
  };
  assertEquals(typeof typeOnly, "function");
});
