/**
 * A utility function for fetching the Healthy Places Index metadata from the SJVAir API.
 *
 * @example Usage
 * ```ts
 * import { getHPIMeta } from "@sjvair/sdk/hpi/get_hpi_meta";
 *
 * const meta = await getHPIMeta();
 * console.log(meta.fields["hpi-pm25"].healthier);
 * // Prints: lower
 * ```
 *
 * @module
 */
import { jsonCall, type RequestOptions } from "$http";
import type { Scale } from "../meta/types.ts";
import { HPI_FIELDS } from "./schemas/mod.ts";
import type { HPIField, HPIFieldInfo, HPIGroup, HPIMetaData } from "./types.ts";

/** The Healthy Places Index metadata, with iterable views of its records. */
export class HPIMeta implements HPIMetaData {
  /**
   * Iterable representations of the metadata.
   */
  asIter: {
    /** The groups, in the server's order. */
    groups: HPIGroup[];
    /** Every field's info with its id, in `HPI_FIELDS` order. */
    fields: Array<HPIFieldInfo & { id: HPIField }>;
    /** Every field's scale, in `HPI_FIELDS` order. */
    scales: Array<Scale>;
  };

  /**
   * Creates an instance of HPIMeta.
   */
  constructor(private meta: HPIMetaData) {
    this.asIter = {
      groups: this.meta.groups,
      fields: HPI_FIELDS.map((id) => ({ id, ...this.meta.fields[id] })),
      scales: HPI_FIELDS.map((id) => this.meta.scales[id]),
    };
  }

  /** The HPI version. */
  get version(): HPIMetaData["version"] {
    return this.meta.version;
  }

  /** The data years, publication year and tract boundary year. */
  get vintage(): HPIMetaData["vintage"] {
    return this.meta.vintage;
  }

  /** Who to credit, and how. */
  get attribution(): HPIMetaData["attribution"] {
    return this.meta.attribution;
  }

  /** The groups fields are listed under. */
  get groups(): HPIMetaData["groups"] {
    return this.meta.groups;
  }

  /** Each field's info, keyed by field id. */
  get fields(): HPIMetaData["fields"] {
    return this.meta.fields;
  }

  /** The texts to show with values. */
  get texts(): HPIMetaData["texts"] {
    return this.meta.texts;
  }

  /** Each field's scale, keyed by field id. */
  get scales(): HPIMetaData["scales"] {
    return this.meta.scales;
  }

  /** The one-level scale that outlines the least healthy 25% of tracts. */
  get outline(): HPIMetaData["outline"] {
    return this.meta.outline;
  }
}

/**
 * Fetches the Healthy Places Index metadata: groups, fields, texts and scales.
 *
 * @param options Optional per-request options: an AbortSignal and extra fetch init.
 *
 * @returns The metadata.
 */
export async function getHPIMeta(options?: RequestOptions): Promise<HPIMeta> {
  return new HPIMeta(
    await jsonCall<HPIMetaData>({ url: "hpi/3.0/meta", options }),
  );
}
