import * as z from "zod";
import { scaleSchema } from "../../meta/schemas/mod.ts";

interface WeatherNoteSchema extends
  z.ZodObject<{
    /** The permanent key of this note */
    key: z.ZodString;
    /** The note's text */
    text: z.ZodString;
    /** The ids of the scales the note belongs under */
    applies_to: z.ZodArray<z.ZodString>;
  }> {}
/** A note shown under the scales it applies to */
export const weatherNoteSchema: WeatherNoteSchema = z.object({
  key: z.string(),
  text: z.string(),
  applies_to: z.array(z.string()),
});

interface WeatherMetaSchema extends
  z.ZodObject<{
    /** The scales weather readings are rated on, by entry-type id */
    scales: z.ZodRecord<z.ZodString, typeof scaleSchema>;
    /** The notes about the readings, by note key */
    notes: z.ZodRecord<z.ZodString, typeof weatherNoteSchema>;
  }> {}
/** The metadata returned from monitors/weather/meta */
export const weatherMetaSchema: WeatherMetaSchema = z.object({
  scales: z.record(z.string(), scaleSchema),
  notes: z.record(z.string(), weatherNoteSchema),
});
